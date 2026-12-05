'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import { z } from 'zod'
import { requireAdmin } from '@/lib/auth/admin'
import { createNotification } from '@/lib/notifications/server'
import { createServiceClient } from '@/lib/supabase/service'
import { isAtomicSubscriptionRuntimeReady } from '@/lib/data/subscription-runtime'

// ═══════════════════════════════════════════════════════════
// EAH — Admin Subscriptions Actions
// ═══════════════════════════════════════════════════════════

type Result = { ok: true } | { ok: false; error: string }

async function logAudit(
  supabase: Awaited<ReturnType<typeof import('@/lib/supabase/server').createClient>>,
  action: string,
  targetId: string,
  meta: Record<string, unknown> = {},
) {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  await supabase.from('audit_logs').insert({
    actor_user_id: user?.id ?? null,
    action,
    entity_type: 'business_subscription',
    entity_id: targetId,
    metadata: meta,
  })
}

// ─── قبول اشتراك معلّق ───

const approveSchema = z.object({
  is_trial: z.boolean(),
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
      'id, business_id, status, plan:subscription_plans(duration_days, trial_days), business:businesses(name, owner_profile_id)',
    )
    .eq('id', parsedId.data)
    .maybeSingle()

  if (lookupError) return { ok: false, error: 'تعذر قراءة طلب الاشتراك. حدّث الصفحة وحاول تاني.' }
  if (!sub) return { ok: false, error: 'الاشتراك مش موجود' }
  if (sub.status !== 'pending') {
    return { ok: false, error: 'الطلب اتعالج بالفعل أو لم يعد في انتظار الموافقة.' }
  }

  const plan = sub.plan as unknown as {
    duration_days?: number | null
    trial_days?: number | null
  } | null
  const isTrial = formData.get('is_trial') === 'on'
  const configuredDays = isTrial ? plan?.trial_days : plan?.duration_days
  const rawDays = String(formData.get('days') ?? '').trim()
  const parsed = approveSchema.safeParse({
    is_trial: isTrial,
    days: rawDays || configuredDays || 30,
  })

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'بيانات غير صحيحة' }
  }

  // Never activate a trial through the non-atomic compatibility path.
  if (parsed.data.is_trial && !(await isAtomicSubscriptionRuntimeReady())) {
    return {
      ok: false,
      error: 'اعتماد التجارب متوقف حتى تثبيت مسار الاشتراكات الذري الآمن؛ لم يتم تغيير أي باقة.',
    }
  }

  const now = new Date()
  const expires = new Date(now.getTime() + parsed.data.days * 24 * 60 * 60 * 1000)
  let usedAtomicApproval = true

  let service: ReturnType<typeof createServiceClient>
  try {
    service = createServiceClient()
  } catch {
    return { ok: false, error: 'خدمة اعتماد الاشتراكات غير متاحة مؤقتًا' }
  }

  const { error: atomicError } = await service.rpc('admin_approve_subscription_atomically', {
    p_subscription_id: parsedId.data,
    p_is_trial: parsed.data.is_trial,
    p_days: parsed.data.days,
    p_actor_user_id: ctx.userId,
  })

  if (atomicError) {
    const missingRpc =
      atomicError.code === 'PGRST202' ||
      atomicError.code === '42883' ||
      /admin_approve_subscription_atomically.*(not found|does not exist)|schema cache/i.test(
        atomicError.message,
      )

    if (!missingRpc) {
      console.error('[subscription-approve] atomic approval failed:', atomicError.message)
      return {
        ok: false,
        error: 'تعذر اعتماد الاشتراك بأمان. لم يتم تغيير الباقة الحالية؛ راجع سجل الإدارة وحاول تاني.',
      }
    }

    // Compatibility path for installations that have not applied the migration:
    // never try to activate a second row while another plan is active.
    const { data: current, error: currentError } = await service
      .from('business_subscriptions')
      .select('id')
      .eq('business_id', sub.business_id)
      .neq('id', parsedId.data)
      .in('status', ['active', 'trial'])
      .limit(1)
      .maybeSingle()

    if (currentError) {
      return { ok: false, error: 'تعذر التحقق من الباقة الحالية. لم يتم تغيير أي اشتراك.' }
    }
    if (current) {
      return {
        ok: false,
        error:
          'اعتماد الترقية الآمن غير مفعّل على قاعدة البيانات بعد. لم يتم تغيير باقتك الحالية؛ يلزم تطبيق ترحيل اعتماد الاشتراكات الذري واختباره على بيئة معزولة أولًا.',
      }
    }

    usedAtomicApproval = false
    const { data: updated, error: fallbackError } = await service
      .from('business_subscriptions')
      .update({
        status: parsed.data.is_trial ? 'trial' : 'active',
        is_trial: parsed.data.is_trial,
        starts_at: now.toISOString(),
        expires_at: expires.toISOString(),
        approved_by: ctx.userId,
        approved_at: now.toISOString(),
        activated_by: ctx.userId,
        updated_at: now.toISOString(),
      })
      .eq('id', parsedId.data)
      .eq('status', 'pending')
      .select('id')
      .maybeSingle()

    if (fallbackError) {
      return { ok: false, error: 'تعذر تنفيذ الاعتماد. لم يتم تغيير أي اشتراك.' }
    }
    if (!updated) {
      return { ok: false, error: 'الطلب اتعالج في جلسة أخرى. حدّث الصفحة.' }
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
        title: parsed.data.is_trial ? 'بدأت تجربتك ✓' : 'اشتراكك اتفعّل ✓',
        body: parsed.data.is_trial
          ? `عندك ${parsed.data.days} يوم تجربة مجانية على "${biz.name}"`
          : `اشتراك "${biz.name}" شغّال لحد ${expires.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}`,
        deepLink: '/merchant/subscription',
      })
    } catch (notificationError) {
      console.error(
        '[subscription-approve] notification failed:',
        notificationError instanceof Error ? notificationError.message : 'unknown error',
      )
    }
  }

  await logAudit(ctx.supabase, 'subscription.approve', parsedId.data, {
    is_trial: parsed.data.is_trial,
    days: parsed.data.days,
    approval_mode: usedAtomicApproval ? 'atomic' : 'single_active_fallback',
  })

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

  const { data: updated, error } = await ctx.supabase
    .from('business_subscriptions')
    .update({ status: 'rejected', rejected_reason: parsed.data.reason })
    .eq('id', parsedId.data)
    .eq('status', 'pending')
    .select('id')
    .maybeSingle()

  if (error) return { ok: false, error: 'تعذر حفظ الرفض. حاول تاني.' }
  if (!updated) return { ok: false, error: 'الطلب اتعالج في جلسة أخرى. حدّث الصفحة.' }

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

  await logAudit(ctx.supabase, 'subscription.reject', parsedId.data, { reason: parsed.data.reason })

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
    .select('id, status, expires_at')
    .eq('id', parsedId.data)
    .maybeSingle()

  if (lookupError) return { ok: false, error: 'تعذر قراءة الاشتراك. حاول تاني.' }
  if (!sub) return { ok: false, error: 'الاشتراك مش موجود' }
  if (sub.status !== 'active' && sub.status !== 'trial') {
    return { ok: false, error: 'لا يمكن تمديد اشتراك غير نشط أو طلب لم يُعتمد.' }
  }

  const now = new Date()
  const expiresAt = sub.expires_at ? new Date(sub.expires_at) : null
  const base = expiresAt && expiresAt > now ? expiresAt : now
  const next = new Date(base.getTime() + days * 24 * 60 * 60 * 1000)

  const { data: updated, error } = await ctx.supabase
    .from('business_subscriptions')
    .update({ expires_at: next.toISOString(), updated_at: now.toISOString() })
    .eq('id', parsedId.data)
    .eq('status', sub.status)
    .select('id')
    .maybeSingle()

  if (error) return { ok: false, error: 'تعذر تنفيذ العملية. حاول مرة أخرى.' }
  if (!updated) return { ok: false, error: 'حالة الاشتراك اتغيرت. حدّث الصفحة وحاول تاني.' }

  await logAudit(ctx.supabase, 'subscription.extend', parsedId.data, { days })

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
    .select('id, status')
    .eq('id', parsedId.data)
    .maybeSingle()

  if (lookupError) return { ok: false, error: 'تعذر قراءة الاشتراك. حاول تاني.' }
  if (!sub) return { ok: false, error: 'الاشتراك مش موجود' }
  if (sub.status !== 'active' && sub.status !== 'trial') {
    return { ok: false, error: 'لا يمكن إلغاء اشتراك غير نشط أو طلب لم يُعتمد.' }
  }

  const { data: updated, error } = await ctx.supabase
    .from('business_subscriptions')
    .update({ status: 'cancelled', updated_at: new Date().toISOString() })
    .eq('id', parsedId.data)
    .eq('status', sub.status)
    .select('id')
    .maybeSingle()

  if (error) return { ok: false, error: 'تعذر تنفيذ العملية. حاول مرة أخرى.' }
  if (!updated) return { ok: false, error: 'حالة الاشتراك اتغيرت. حدّث الصفحة وحاول تاني.' }

  await logAudit(ctx.supabase, 'subscription.cancel', parsedId.data)

  revalidatePath('/admin/subscriptions')
  revalidatePath('/merchant/subscription')
  revalidateTag('admin-badges', 'default')
  return { ok: true }
}
