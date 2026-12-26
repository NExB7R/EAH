'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { requireMerchantBusiness } from '@/lib/auth/merchant'
import { createNotification } from '@/lib/notifications/server'
import { canTransitionMerchantOrderStatus } from '@/lib/data/order-status-transitions'

const statusSchema = z.enum([
  'sent',
  'seen',
  'accepted',
  'rejected',
  'delivered',
  'cancelled',
  'preparing',
  'on_way',
])

export type OrderActionResult = { ok: true } | { ok: false; error: string }

const STATUS_LABEL: Record<string, string> = {
  sent: 'جديد',
  seen: 'شافه',
  accepted: 'اتأكد',
  rejected: 'اترفض',
  preparing: 'بيتحضّر',
  on_way: 'في الطريق',
  delivered: 'اتسلّم',
  cancelled: 'اتلغى',
}

const STATUS_BODY: Record<string, string> = {
  accepted: 'نشاطك وافق على طلبك — استعد!',
  preparing: 'طلبك بيتحضّر دلوقتي',
  on_way: 'طلبك في الطريق إليك',
  delivered: 'وصل! يا رب تكون سعيد بالخدمة',
  rejected: 'النشاط معتذر — حاول تاني أو كلمه',
  cancelled: 'الطلب اتلغى',
  seen: 'النشاط شاف طلبك',
}

const requireMerchant = requireMerchantBusiness

export async function updateOrderStatus(
  orderId: string,
  status: string,
): Promise<OrderActionResult> {
  const ctx = await requireMerchant()
  if (!ctx.ok) return { ok: false, error: ctx.error }

  const parsed = statusSchema.safeParse(status)
  if (!parsed.success) return { ok: false, error: 'حالة غير صحيحة' }

  // تأكد إن الطلب لنشاط صاحب النشاط، وميّز بين عدم الوجود وفشل القراءة.
  const { data: order, error: orderLookupError } = await ctx.supabase
    .from('order_requests')
    .select('id, customer_profile_id, order_code, business_id, status, accepted_at')
    .eq('id', orderId)
    .eq('business_id', ctx.biz.id)
    .maybeSingle()

  if (orderLookupError) {
    return { ok: false, error: 'تعذر تحميل الطلب. حدّث القائمة وحاول تاني.' }
  }
  if (!order) return { ok: false, error: 'الطلب مش موجود' }

  const currentStatus = order.status as string
  if (!canTransitionMerchantOrderStatus(currentStatus, parsed.data)) {
    return {
      ok: false,
      error: `مش ممكن تروح من "${currentStatus}" لـ "${parsed.data}"`,
    }
  }

  const now = new Date()
  const nowIso = now.toISOString()

  // Timestamps based on transition
  const transitionFields: Record<string, string> = {}
  if (parsed.data === 'accepted' && !order.accepted_at) {
    transitionFields.accepted_at = nowIso
  }
  if (parsed.data === 'delivered' && currentStatus !== 'delivered') {
    transitionFields.delivered_at = nowIso
    transitionFields.feedback_due_at = new Date(now.getTime() + 60 * 60 * 1000).toISOString()
    transitionFields.feedback_reminder_at = new Date(
      now.getTime() + 60 * 60 * 1000 + 30 * 60 * 1000,
    ).toISOString()
  }

  // Compare-and-set: prevent cross-business writes and double transitions
  // when two merchant sessions act on the same previously-read status.
  const { data: updated, error: updateError } = await ctx.supabase
    .from('order_requests')
    .update({
      status: parsed.data,
      updated_at: nowIso,
      ...transitionFields,
    })
    .eq('id', orderId)
    .eq('business_id', ctx.biz.id)
    .eq('status', currentStatus)
    .select('id')
    .maybeSingle()

  if (updateError) return { ok: false, error: 'تعذر تنفيذ العملية. حاول مرة أخرى.' }
  if (!updated) {
    return {
      ok: false,
      error: 'الطلب اتغير بالفعل أو لم يعد متاحًا للتحديث؛ حدّث القائمة وحاول تاني.',
    }
  }

  // Audit reaction
  await ctx.supabase.from('order_reactions').insert({
    order_id: orderId,
    actor_type: 'merchant',
    actor_id: ctx.userId,
    action: parsed.data,
    metadata: { from: currentStatus, to: parsed.data },
  })

  // إشعار للمستخدم (لو مسجل)
  if (order.customer_profile_id && STATUS_BODY[parsed.data]) {
    void createNotification({
      userId: order.customer_profile_id,
      type: 'order_status',
      title: `طلبك #${order.order_code ?? ''} — ${STATUS_LABEL[parsed.data] ?? parsed.data}`,
      body: `${ctx.biz.name}: ${STATUS_BODY[parsed.data]}`,
      deepLink: `/account/orders`,
      pushTag: `order-${orderId}-${parsed.data}`,
    }).catch(() => {})
  }

  revalidatePath('/merchant/orders')
  revalidatePath('/account/orders')
  revalidatePath('/admin/orders')
  revalidatePath('/admin')
  revalidatePath('/merchant')
  return { ok: true }
}
