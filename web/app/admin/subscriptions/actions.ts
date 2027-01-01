'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import { z } from 'zod'
import { requireAdmin } from '@/lib/auth/admin'
import { createNotification } from '@/lib/notifications/server'
import { createServiceClient } from '@/lib/supabase/service'
import { isAtomicSubscriptionRuntimeReady } from '@/lib/data/subscription-runtime'
import { logAuditPhase } from '@/lib/logging/audit'

// ═══════════════════════════════════════════════════════════
// EAH — Admin Subscriptions Actions
// ═══════════════════════════════════════════════════════════

type Result = { ok: true } | { ok: false; error: string }

// ─── قبول اشتراك معلّق ───

const approveSchema = z.object({
  days: z.coerce.number().int().min(1).max(730),
})

export async function approveSubscription(id: string, formData: FormData): Promise<Result> {
  const ctx = await requireAdmin()
  if (!ctx.ok) return ctx

  const parsedId = z.string().uuid().safeParse(id)
  if (!parsedId.success) return { ok: false, error: 'معرّف الاشتراك غير صحيح' }

  const { data: sub, error: lookupError } = await ctx.supabase
    .from('business_subscriptions')
    .select(
      'id, business_id, status, plan:subscription_plans(duration_days), business:businesses(name, owner_profile_id)',
    )
    .eq('id', parsedId.data)
    .maybeSingle()

  if (lookupError) return { ok: false, error: 'تعذر قراءة طلب الاشتراك. حدّث الصفحة وحاول تاني.' }
  if (!sub) return { ok: false, error: 'الاشتراك مش موجود' }
  if (sub.status !== 'pending') {
    return { ok: false, error: 'الطلب اتعالج بالفعل أو لم يعد في انتظار الموافقة.' }
  }

  const plan = sub.plan as unknown as { duration_days?: number | null } | null
  const rawDays = String(formData.get('days') ?? '').trim()
  const requestedDays = rawDays || plan?.duration_days
  if (requestedDays === null || requestedDays === undefined || requestedDays === '') {
    return { ok: false, error: 'مدة الباقة غير محددة. لم يتم اعتماد الاشتراك.' }
  }

  const parsed = approveSchema.safeParse({ days: requestedDays })
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'بيانات غير صحيحة' }
  }

  if (!(await isAtomicSubscriptionRuntimeReady())) {
    return {
      ok: false,
      error:
        'اعتماد الاشتراكات الآمن غير مفعّل على قاعدة البيانات بعد. لم يتم تغيير الباقة؛ يلزم تطبيق ترحيل الإصدار الذري 3 واختباره أولاً.',
    }
  }

  let service: ReturnType<typeof createServiceClient>
  try {
    service = createServiceClient()
  } catch {
    return { ok: false, error: 'خدمة اعتماد الاشتراكات غير متاحة مؤقتًا' }
  }

  const auditInput = {
    actorUserId: ctx.userId,
    action: 'subscription.approve',
    entityType: 'business_subscription',
    entityId: parsedId.data,
    metadata: { is_trial: false, days: parsed.data.days, approval_mode: 'atomic' },
  }
  if (!(await logAuditPhase(ctx.supabase, auditInput, 'requested'))) {
    return { ok: false, error: 'تعذر تسجيل نية اعتماد الاشتراك. لم يتم تغيير الباقة.' }
  }

  const { error: atomicError } = await service.rpc('admin_approve_subscription_atomically', {
    p_subscription_id: parsedId.data,
    p_is_trial: false,
    p_days: parsed.data.days,
    p_actor_user_id: ctx.userId,
  })

  if (atomicError) {
    await logAuditPhase(ctx.supabase, auditInput, 'failed')
    console.error('[subscription-approve] atomic approval failed:', atomicError.message)
    return {
      ok: false,
      error:
        'تعذر اعتماد الاشتراك بأمان. لم يتم تغيير الباقة الحالية؛ راجع سجل الإدارة وحاول تاني.',
    }
  }

  const biz = sub.business as unknown as {
    name: string
    owner_profile_id: string | null
  } | null
  if (biz?.owner_profile_id) {
    try {
      await createNotification({
        userId: biz.owner_profile_id,
        type: 'admin',
        title: 'اشتراكك اتفعّل ✓',
        body:
          'اشتراك "' +
          biz.name +
          '" اتفعّل لمدة ' +
          parsed.data.days.toLocaleString('ar-EG') +
          ' يوم.',
        deepLink: '/merchant/subscription',
      })
    } catch (notificationError) {
      console.error(
        '[subscription-approve] notification failed:',
        notificationError instanceof Error ? notificationError.message : 'unknown error',
      )
    }
  }

  if (!(await logAuditPhase(ctx.supabase, auditInput, 'succeeded'))) {
    console.error(
      '[audit] subscription approval completed but the outcome event could not be persisted',
    )
  }

  revalidatePath('/admin/subscriptions')
  revalidatePath('/merchant/subscription')
  revalidateTag('admin-badges', 'default')
  return { ok: true }
}

// ─── رفض اشتراك ───

const rejectSchema = z.object({ reason: z.string().min(5).max(300) })

export async function rejectSubscription(id: string, formData: FormData): Promise<Result> {
  const ctx = await requireAdmin()
  if (!ctx.ok) return ctx

  const parsedId = z.string().uuid().safeParse(id)
  if (!parsedId.success) return { ok: false, error: 'معرّف الاشتراك غير صحيح' }

  const parsed = rejectSchema.safeParse({
    reason: String(formData.get('reason') ?? '').trim(),
  })

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'السبب قصير' }
  }

  const { data: sub, error: lookupError } = await ctx.supabase
    .from('business_subscriptions')
    .select('id, status, business:businesses(name, owner_profile_id)')
    .eq('id', parsedId.data)
    .maybeSingle()

  if (lookupError) return { ok: false, error: 'تعذر قراءة طلب الاشتراك. حاول تاني.' }
  if (!sub) return { ok: false, error: 'الاشتراك مش موجود' }
  if (sub.status !== 'pending') {
    return { ok: false, error: 'لا يمكن رفض طلب لم يعد معلقًا.' }
  }

  const auditInput = {
    actorUserId: ctx.userId,
    action: 'subscription.reject',
    entityType: 'business_subscription',
    entityId: parsedId.data,
    metadata: { reason_length: parsed.data.reason.length },
  }
  if (!(await logAuditPhase(ctx.supabase, auditInput, 'requested'))) {
    return { ok: false, error: 'تعذر تسجيل نية رفض الاشتراك. لم يتم تغيير حالته.' }
  }

  const { data: updated, error } = await ctx.supabase
    .from('business_subscriptions')
    .update({ status: 'rejected', rejected_reason: parsed.data.reason })
    .eq('id', parsedId.data)
    .eq('status', 'pending')
    .select('id')
    .maybeSingle()

  if (error) {
    await logAuditPhase(ctx.supabase, auditInput, 'failed')
    return { ok: false, error: 'تعذر حفظ الرفض. حاول تاني.' }
  }
  if (!updated) {
    await logAuditPhase(ctx.supabase, auditInput, 'failed')
    return { ok: false, error: 'الطلب اتعالج في جلسة أخرى. حدّث الصفحة.' }
  }

  const biz = sub.business as unknown as { name: string; owner_profile_id: string | null } | null
  if (biz?.owner_profile_id) {
    try {
      await createNotification({
        userId: biz.owner_profile_id,
        type: 'admin',
        title: 'الاشتراك مرفوض',
        body: `السبب: ${parsed.data.reason}`,
        deepLink: '/merchant/subscription',
      })
    } catch (notificationError) {
      console.error(
        '[subscription-reject] notification failed:',
        notificationError instanceof Error ? notificationError.message : 'unknown error',
      )
    }
  }

  if (!(await logAuditPhase(ctx.supabase, auditInput, 'succeeded'))) {
    console.error(
      '[audit] subscription rejection completed but the outcome event could not be persisted',
    )
  }

  revalidatePath('/admin/subscriptions')
  revalidatePath('/merchant/subscription')
  revalidateTag('admin-badges', 'default')
  return { ok: true }
}

// ─── تمديد ───

export async function extendSubscription(id: string, days: number): Promise<Result> {
  const ctx = await requireAdmin()
  if (!ctx.ok) return ctx

  const parsedId = z.string().uuid().safeParse(id)
  if (!parsedId.success) return { ok: false, error: 'معرّف الاشتراك غير صحيح' }

  if (!Number.isInteger(days) || days < 1 || days > 730) {
    return { ok: false, error: 'عدد أيام غير صالح' }
  }

  const { data: sub, error: lookupError } = await ctx.supabase
    .from('business_subscriptions')
    .select('id, status, is_trial, expires_at, plan:subscription_plans(price_egp)')
    .eq('id', parsedId.data)
    .maybeSingle()

  if (lookupError) return { ok: false, error: 'تعذر قراءة الاشتراك. حاول تاني.' }
  if (!sub) return { ok: false, error: 'الاشتراك مش موجود' }
  const planRelation = sub.plan as unknown as
    { price_egp: number | string | null }[] | { price_egp: number | string | null } | null
  const plan = Array.isArray(planRelation) ? (planRelation[0] ?? null) : planRelation
  const price = Number(plan?.price_egp ?? 0)
  if (sub.status !== 'active' || sub.is_trial || !Number.isFinite(price) || price <= 0) {
    return {
      ok: false,
      error: 'تمديد Basic الدائمة أو التجربة غير متاح؛ يمكن تمديد الاشتراك المدفوع النشط فقط.',
    }
  }

  const now = new Date()
  const expiresAt = sub.expires_at ? new Date(sub.expires_at) : null
  if (!expiresAt || !Number.isFinite(expiresAt.getTime())) {
    return { ok: false, error: 'تاريخ انتهاء الاشتراك المدفوع غير صالح؛ يلزم مراجعته قبل التمديد.' }
  }
  const base = expiresAt > now ? expiresAt : now
  const next = new Date(base.getTime() + days * 24 * 60 * 60 * 1000)

  const auditInput = {
    actorUserId: ctx.userId,
    action: 'subscription.extend',
    entityType: 'business_subscription',
    entityId: parsedId.data,
    metadata: { days, prior_status: sub.status },
  }
  if (!(await logAuditPhase(ctx.supabase, auditInput, 'requested'))) {
    return { ok: false, error: 'تعذر تسجيل نية تمديد الاشتراك. لم يتم تغيير مدته.' }
  }

  const { data: updated, error } = await ctx.supabase
    .from('business_subscriptions')
    .update({ expires_at: next.toISOString(), updated_at: now.toISOString() })
    .eq('id', parsedId.data)
    .eq('status', sub.status)
    .eq('expires_at', sub.expires_at)
    .select('id')
    .maybeSingle()

  if (error) {
    await logAuditPhase(ctx.supabase, auditInput, 'failed')
    return { ok: false, error: 'تعذر تنفيذ العملية. حاول مرة أخرى.' }
  }
  if (!updated) {
    await logAuditPhase(ctx.supabase, auditInput, 'failed')
    return { ok: false, error: 'حالة الاشتراك اتغيرت. حدّث الصفحة وحاول تاني.' }
  }
  if (!(await logAuditPhase(ctx.supabase, auditInput, 'succeeded'))) {
    console.error(
      '[audit] subscription extension completed but the outcome event could not be persisted',
    )
  }

  revalidatePath('/admin/subscriptions')
  revalidatePath('/merchant/subscription')
  return { ok: true }
}

// ─── إلغاء ───

export async function cancelSubscription(id: string): Promise<Result> {
  const ctx = await requireAdmin()
  if (!ctx.ok) return ctx

  const parsedId = z.string().uuid().safeParse(id)
  if (!parsedId.success) return { ok: false, error: 'معرّف الاشتراك غير صحيح' }

  const { data: sub, error: lookupError } = await ctx.supabase
    .from('business_subscriptions')
    .select('id, status, is_trial, expires_at, plan:subscription_plans(price_egp)')
    .eq('id', parsedId.data)
    .maybeSingle()

  if (lookupError) return { ok: false, error: 'تعذر قراءة الاشتراك. حاول تاني.' }
  if (!sub) return { ok: false, error: 'الاشتراك مش موجود' }

  const planRelation = sub.plan as unknown as { price_egp: number | string | null }[] | { price_egp: number | string | null } | null
  const plan = Array.isArray(planRelation) ? (planRelation[0] ?? null) : planRelation
  const price = Number(plan?.price_egp ?? 0)
  const expiry = sub.expires_at ? Date.parse(sub.expires_at) : Number.NaN
  const isValidTimedTrial = sub.status === 'trial' && sub.is_trial && Number.isFinite(expiry)
  const isValidPaid =
    sub.status === 'active' &&
    !sub.is_trial &&
    Number.isFinite(price) &&
    price > 0 &&
    Number.isFinite(expiry)

  if (!isValidTimedTrial && !isValidPaid) {
    return {
      ok: false,
      error: 'لا يمكن إلغاء Basic الدائمة أو اشتراك غير صالح؛ راجع حالة الاشتراك وتاريخه أولًا.',
    }
  }

  const auditInput = {
    actorUserId: ctx.userId,
    action: 'subscription.cancel',
    entityType: 'business_subscription',
    entityId: parsedId.data,
    metadata: { prior_status: sub.status, is_trial: sub.is_trial },
  }
  if (!(await logAuditPhase(ctx.supabase, auditInput, 'requested'))) {
    return { ok: false, error: 'تعذر تسجيل نية إلغاء الاشتراك. لم يتم تغيير حالته.' }
  }

  const { data: updated, error } = await ctx.supabase
    .from('business_subscriptions')
    .update({ status: 'cancelled', updated_at: new Date().toISOString() })
    .eq('id', parsedId.data)
    .eq('status', sub.status)
    .select('id')
    .maybeSingle()

  if (error) {
    await logAuditPhase(ctx.supabase, auditInput, 'failed')
    return { ok: false, error: 'تعذر تنفيذ العملية. حاول مرة أخرى.' }
  }
  if (!updated) {
    await logAuditPhase(ctx.supabase, auditInput, 'failed')
    return { ok: false, error: 'حالة الاشتراك اتغيرت. حدّث الصفحة وحاول تاني.' }
  }
  if (!(await logAuditPhase(ctx.supabase, auditInput, 'succeeded'))) {
    console.error(
      '[audit] subscription cancellation completed but the outcome event could not be persisted',
    )
  }

  revalidatePath('/admin/subscriptions')
  revalidatePath('/merchant/subscription')
  revalidateTag('admin-badges', 'default')
  return { ok: true }
}
