import { createNotification } from '@/lib/notifications/server'
import { createServiceClient } from '@/lib/supabase/service'
import {
  getFeedbackReminderProcessedIds,
  getNewAutoDeliveryReactionIds,
} from './orders-auto-core'

// ═══════════════════════════════════════════════════════════════════
// Lazy housekeeping — no cron needed.
// Called on order pages (merchant + customer). Idempotent.
//   - autoDeliverDueOrders: accepted orders past expected_delivery_at
//   - expireStaleOrders: sent/seen orders past deadline_at
// ═══════════════════════════════════════════════════════════════════

const FEEDBACK_DELAY_MS = 60 * 60 * 1000 // 1 hour after delivered (feedback due)
const FEEDBACK_REMINDER_DELAY_MS = 30 * 60 * 1000 // +30 min for reminder

export async function autoDeliverDueOrders(): Promise<number> {
  const supabase = createServiceClient()
  const now = new Date()
  const nowIso = now.toISOString()

  const { data: due } = await supabase
    .from('order_requests')
    .select('id')
    .in('status', ['accepted', 'preparing', 'on_way'])
    .lt('expected_delivery_at', nowIso)
    .limit(50)

  if (!due || due.length === 0) return 0

  const ids = due.map((o) => o.id)
  const feedbackDueAt = new Date(now.getTime() + FEEDBACK_DELAY_MS).toISOString()
  const feedbackReminderAt = new Date(
    now.getTime() + FEEDBACK_DELAY_MS + FEEDBACK_REMINDER_DELAY_MS,
  ).toISOString()

  const { data: updatedOrders, error } = await supabase
    .from('order_requests')
    .update({
      status: 'delivered',
      delivered_at: nowIso,
      feedback_due_at: feedbackDueAt,
      feedback_reminder_at: feedbackReminderAt,
      updated_at: nowIso,
    })
    .in('id', ids)
    .in('status', ['accepted', 'preparing', 'on_way']) // ← race-safe guard
    .select('id')

  if (error) return 0

  // Use only rows returned by the guarded UPDATE. A concurrent request may have
  // already transitioned some of the initially selected orders.
  const updatedIds = (updatedOrders ?? []).map((order) => order.id)
  if (updatedIds.length === 0) return 0

  // Preserve existing audit rows, but never infer a transition from the initial SELECT.
  const { data: existing, error: existingError } = await supabase
    .from('order_reactions')
    .select('order_id')
    .in('order_id', updatedIds)
    .eq('action', 'auto_delivered')

  if (existingError) {
    console.error('[orders-auto] auto-delivery audit lookup failed:', existingError.message)
    return updatedIds.length
  }

  const newReactionIds = getNewAutoDeliveryReactionIds(
    updatedIds,
    (existing ?? []).map((reaction) => reaction.order_id),
  )
  const newReactions = newReactionIds.map((id) => ({
    order_id: id,
    actor_type: 'system' as const,
    actor_id: null,
    action: 'auto_delivered',
    metadata: { reason: 'past_expected_delivery_at' },
  }))

  if (newReactions.length > 0) {
    const { error: auditError } = await supabase.from('order_reactions').insert(newReactions)
    if (auditError) {
      console.error('[orders-auto] auto-delivery audit insert failed:', auditError.message)
    }
  }

  return updatedIds.length
}

// ═══════════════════════════════════════════════════════════════════
// Feedback reminder — send ONE reminder, +30 min after feedback due
// (so we're not annoying). Only for delivered orders without feedback.
// ═══════════════════════════════════════════════════════════════════
export async function sendFeedbackReminders(): Promise<number> {
  const supabase = createServiceClient()
  const nowIso = new Date().toISOString()

  const { data: due } = await supabase
    .from('order_requests')
    .select('id, order_code, customer_profile_id, business_id')
    .eq('status', 'delivered')
    .is('feedback_rating', null)
    .is('feedback_reminder_sent_at', null)
    .not('feedback_reminder_at', 'is', null)
    .lte('feedback_reminder_at', nowIso)
    .limit(50)

  if (!due || due.length === 0) return 0

  const successfullyNotifiedOrderIds: string[] = []

  for (const o of due) {
    if (!o.customer_profile_id) continue

    try {
      const notification = await createNotification({
        userId: o.customer_profile_id,
        type: 'system',
        title: `رأيك يهمنا — طلب #${o.order_code}`,
        body: 'كيف كانت تجربتك؟ رأيك يساعدنا نحسّن الخدمة',
        deepLink: '/account/orders',
      })
      if (notification.ok) successfullyNotifiedOrderIds.push(o.id)
    } catch (notificationError) {
      console.error(
        '[orders-auto] feedback reminder delivery failed:',
        notificationError instanceof Error ? notificationError.message : 'unknown error',
      )
    }
  }

  // A failed notification stays eligible for retry. Orders without a linked
  // customer account are marked as processed because there is no recipient.
  const processedIds = getFeedbackReminderProcessedIds(due, successfullyNotifiedOrderIds)
  if (processedIds.length === 0) return 0

  const { data: processed, error: updateError } = await supabase
    .from('order_requests')
    .update({ feedback_reminder_sent_at: nowIso })
    .in('id', processedIds)
    .is('feedback_reminder_sent_at', null)
    .select('id')

  if (updateError) {
    console.error('[orders-auto] feedback reminder status update failed:', updateError.message)
    return 0
  }

  return processed?.length ?? 0
}
