'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import { z } from 'zod'
import { requireAdmin } from '@/lib/auth/admin'
import { apiLimiter, checkRateLimit } from '@/lib/rate-limit'
import { resolveAdApprovalSchedule } from '@/lib/ads/approval-schedule'
import { resolveAdSlotApprovalAvailability } from '@/lib/ads/slot-approval'
import { createNotification } from '@/lib/notifications/server'
import { parseCairoLocalDateTime } from '@/lib/utils/timezone'
import { logAudit } from '@/lib/logging/audit'
import { createServiceClient } from '@/lib/supabase/service'

// ═══════════════════════════════════════════════════════════
// EAH — Admin Ads Actions
// ═══════════════════════════════════════════════════════════

type Result = { ok: true; id?: string } | { ok: false; error: string }

const idSchema = z.string().uuid('معرّف الإعلان غير صحيح')
const optionalLocalDate = z
  .string()
  .optional()
  .or(z.literal(''))
  .refine((value) => !value || parseCairoLocalDateTime(value) !== null, {
    message: 'صيغة التاريخ غير صحيحة',
  })

const approveSchema = z.object({
  startsAt: optionalLocalDate,
  endsAt: optionalLocalDate,
})

async function getModerationContext() {
  const ctx = await requireAdmin()
  if (!ctx.ok) return ctx

  const limit = await checkRateLimit(apiLimiter, `admin-ads:${ctx.userId}`, {
    failClosed: true,
  })
  if (!limit.ok) return { ok: false as const, error: limit.error }

  let adminDb: ReturnType<typeof createServiceClient>
  try {
    adminDb = createServiceClient()
  } catch {
    return { ok: false as const, error: 'خدمة إدارة الإعلانات غير متاحة مؤقتًا' }
  }

  return { ok: true as const, ctx, adminDb }
}

function invalidTransition(): Result {
  return {
    ok: false,
    error: 'حالة الإعلان اتغيرت أو الإعلان مش موجود. حدّث القائمة وحاول تاني.',
  }
}

async function finishModeration(
  adminDb: ReturnType<typeof createServiceClient>,
  actorUserId: string,
  id: string,
  action: string,
  metadata?: Record<string, unknown>,
) {
  await logAudit(adminDb, {
    actorUserId,
    action,
    entityType: 'advertisement',
    entityId: id,
    metadata,
  })
}

async function notifyAdOwner(
  adminDb: ReturnType<typeof createServiceClient>,
  id: string,
  notification: { title: string; body: string; tag: string },
): Promise<void> {
  try {
    const { data: ad, error } = await adminDb
      .from('ads')
      .select('owner_profile_id')
      .eq('id', id)
      .maybeSingle()

    if (error || !ad?.owner_profile_id) return

    const result = await createNotification({
      userId: ad.owner_profile_id,
      type: 'admin',
      title: notification.title,
      body: notification.body,
      deepLink: '/merchant/ads',
      pushTag: notification.tag,
    })
    if (!result.ok) {
      console.error('[admin-ads] merchant notification could not be saved')
    }
  } catch (error) {
    console.error(
      '[admin-ads] merchant notification failed:',
      error instanceof Error ? error.message : 'unknown error',
    )
  }
}

export async function updateAdSlotBasePrice(
  slotId: string,
  basePrice: number,
  reviewNote: string,
): Promise<Result> {
  const auth = await getModerationContext()
  if (!auth.ok) return { ok: false, error: auth.error }

  const parsed = z.object({
    slotId: idSchema,
    basePrice: z.number().int().min(0).max(10_000_000),
    reviewNote: z.string().trim().min(8).max(300),
  }).safeParse({ slotId, basePrice, reviewNote })

  if (!parsed.success) {
    return { ok: false, error: 'اكتب سعرًا صحيحًا بالجنيه المصري' }
  }

  // ad_slots is readable to browser roles, but price updates remain server-only.
  const serviceSupabase = auth.adminDb
  const { data: slot, error: readError } = await serviceSupabase
    .from('ad_slots')
    .select('id, code, base_price_egp')
    .eq('id', parsed.data.slotId)
    .maybeSingle()

  if (readError || !slot) {
    return { ok: false, error: 'المساحة الإعلانية غير موجودة أو لا يمكن قراءتها' }
  }

  const previousPrice = Number(slot.base_price_egp)
  const nextPrice = parsed.data.basePrice

  if (previousPrice === nextPrice) return { ok: true, id: slot.id }

  const { data: updated, error } = await serviceSupabase
    .from('ad_slots')
    .update({ base_price_egp: nextPrice })
    .eq('id', slot.id)
    .eq('base_price_egp', previousPrice)
    .select('id')
    .maybeSingle()

  if (error) {
    return { ok: false, error: 'تعذر تحديث السعر. حاول مرة أخرى.' }
  }
  if (!updated) {
    return { ok: false, error: 'تغير السعر في جلسة أخرى. حدّث الصفحة وحاول مرة ثانية.' }
  }

  await logAudit(serviceSupabase, {
    actorUserId: auth.ctx.userId,
    action: 'ad_slot.price.update',
    entityType: 'ad_slot',
    entityId: slot.id,
    metadata: {
      slot_code: slot.code,
      previous_price_egp: previousPrice,
      next_price_egp: nextPrice,
      duration_days: 7,
      pricing_mode: 'manual_admin_review',
      review_note: parsed.data.reviewNote,
    },
  })

  revalidatePath('/admin/ads')
  revalidatePath('/advertise')
  revalidateTag('ads', 'default')
  return { ok: true, id: updated.id }
}

export async function updateAdSlotDurationPrice(input: {
  slotId: string
  durationDays: number
  priceEgp: number
  reviewNote: string
}): Promise<Result> {
  const auth = await getModerationContext()
  if (!auth.ok) return { ok: false, error: auth.error }

  const parsed = z
    .object({
      slotId: idSchema,
      durationDays: z.union([z.literal(14), z.literal(30), z.literal(90)]),
      priceEgp: z.number().finite().min(1).max(10_000_000).multipleOf(0.01),
      reviewNote: z.string().trim().min(8).max(300),
    })
    .safeParse(input)

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? 'راجع مدة الحملة والسعر وملاحظة المراجعة',
    }
  }

  const serviceSupabase = auth.adminDb
  const { data: slot, error: slotError } = await serviceSupabase
    .from('ad_slots')
    .select('id, code')
    .eq('id', parsed.data.slotId)
    .eq('is_active', true)
    .maybeSingle()

  if (slotError || !slot) {
    return { ok: false, error: 'المساحة الإعلانية غير متاحة' }
  }

  const { data: previous, error: previousError } = await serviceSupabase
    .from('ad_slot_pricing')
    .select('id, price_egp, is_active, review_note')
    .eq('slot_id', slot.id)
    .eq('duration_days', parsed.data.durationDays)
    .maybeSingle()

  if (previousError) {
    return {
      ok: false,
      error: 'إدارة أسعار المدد غير مفعّلة بعد. يلزم تطبيق ترحيل التسعير على بيئة اختبار أولًا.',
    }
  }

  const reviewedAt = new Date().toISOString()
  const { data: saved, error: saveError } = await serviceSupabase
    .from('ad_slot_pricing')
    .upsert(
      {
        slot_id: slot.id,
        duration_days: parsed.data.durationDays,
        price_egp: parsed.data.priceEgp,
        is_active: true,
        reviewed_at: reviewedAt,
        reviewed_by: auth.ctx.userId,
        review_note: parsed.data.reviewNote,
      },
      { onConflict: 'slot_id,duration_days' },
    )
    .select('id')
    .single()

  if (saveError || !saved) {
    return {
      ok: false,
      error: 'تعذر حفظ سعر المدة. تأكد من جاهزية جدول التسعير وصلاحياته.',
    }
  }

  await logAudit(serviceSupabase, {
    actorUserId: auth.ctx.userId,
    action: 'ad_slot.duration_price.update',
    entityType: 'ad_slot_pricing',
    entityId: saved.id,
    beforeData: previous
      ? {
          slot_id: slot.code,
          duration_days: parsed.data.durationDays,
          price_egp: Number(previous.price_egp),
          is_active: previous.is_active,
        }
      : null,
    afterData: {
      slot_id: slot.code,
      duration_days: parsed.data.durationDays,
      price_egp: parsed.data.priceEgp,
      is_active: true,
      reviewed_at: reviewedAt,
      review_note: parsed.data.reviewNote,
    },
  })

  revalidatePath('/admin/ads')
  revalidatePath('/advertise')
  revalidateTag('ads', 'default')
  return { ok: true, id: saved.id }
}

export async function approveAd(id: string, formData: FormData): Promise<Result> {
  const auth = await getModerationContext()
  if (!auth.ok) return { ok: false, error: auth.error }

  const parsedId = idSchema.safeParse(id)
  if (!parsedId.success) return { ok: false, error: 'معرّف الإعلان غير صحيح' }

  if (formData.get('paymentConfirmed') !== 'true') {
    return {
      ok: false,
      error: 'لازم تأكد استلام الدفع يدويًا قبل تفعيل الإعلان.',
    }
  }

  const parsed = approveSchema.safeParse({
    startsAt: String(formData.get('startsAt') ?? '').trim(),
    endsAt: String(formData.get('endsAt') ?? '').trim(),
  })
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'بيانات غير صحيحة' }

  const { data: existingAd, error: readError } = await auth.adminDb
    .from('ads')
    .select('slot_id, starts_at, ends_at')
    .eq('id', parsedId.data)
    .eq('status', 'pending')
    .maybeSingle()

  if (readError) {
    return { ok: false, error: 'تعذر قراءة مواعيد الطلب. حدّث الصفحة وحاول تاني.' }
  }
  if (!existingAd) return invalidTransition()

  const { data: approvalSlot, error: slotReadError } = await auth.adminDb
    .from('ad_slots')
    .select('id, is_active')
    .eq('id', existingAd.slot_id)
    .maybeSingle()
  const slotAvailability = resolveAdSlotApprovalAvailability({
    slot: approvalSlot ? { is_active: approvalSlot.is_active } : null,
    hasError: Boolean(slotReadError),
  })
  if (!slotAvailability.ok) {
    return {
      ok: false,
      error:
        slotAvailability.reason === 'read_error'
          ? 'تعذر التحقق من حالة مساحة الإعلان. حدّث الصفحة وحاول مرة أخرى.'
          : 'المساحة الإعلانية متوقفة أو غير موجودة. أعد تفعيلها قبل اعتماد الإعلان.',
    }
  }

  const schedule = resolveAdApprovalSchedule({
    requestedStart: parsed.data.startsAt,
    requestedEnd: parsed.data.endsAt,
    existingStart: existingAd.starts_at,
    existingEnd: existingAd.ends_at,
    now: new Date(),
  })
  if (!schedule) {
    return {
      ok: false,
      error: 'راجع بداية ونهاية الإعلان؛ تاريخ النهاية يجب أن يكون بعد البداية ولم يمر.',
    }
  }

  const start = schedule.startsAt
  const end = schedule.endsAt

  const { data: updated, error } = await auth.adminDb
    .from('ads')
    .update({
      status: 'active',
      starts_at: start.toISOString(),
      ends_at: end?.toISOString() ?? null,
      rejected_reason: null,
    })
    .eq('id', parsedId.data)
    .eq('slot_id', existingAd.slot_id)
    .eq('status', 'pending')
    .select('id')
    .maybeSingle()

  if (error) return { ok: false, error: 'تعذر حفظ الموافقة. راجع الصلاحيات وحاول تاني.' }
  if (!updated) return invalidTransition()

  await finishModeration(auth.adminDb, auth.ctx.userId, updated.id, 'ad.approve', {
    starts_at: start.toISOString(),
    ends_at: end?.toISOString() ?? null,
    payment_confirmed: true,
    payment_mode: 'manual_admin_confirmation',
  })
  await notifyAdOwner(auth.adminDb, updated.id, {
    title: 'تم اعتماد إعلانك',
    body: 'وافقت إدارة EAH على إعلانك. تابع موعد وحالة العرض من لوحة الإعلانات.',
    tag: `ad-${updated.id}-approved`,
  })

  revalidatePath('/admin/ads')
  revalidatePath('/merchant/ads')
  revalidateTag('ads', 'default')
  return { ok: true, id: updated.id }
}

export async function rejectAd(id: string, reason: string): Promise<Result> {
  const auth = await getModerationContext()
  if (!auth.ok) return { ok: false, error: auth.error }

  const parsedId = idSchema.safeParse(id)
  if (!parsedId.success) return { ok: false, error: 'معرّف الإعلان غير صحيح' }
  const parsedReason = z
    .string()
    .trim()
    .min(8, 'سبب الرفض لازم يكون واضحًا (8 أحرف على الأقل)')
    .max(300, 'سبب الرفض طويل')
    .safeParse(reason)
  if (!parsedReason.success) {
    return { ok: false, error: parsedReason.error.issues[0]?.message ?? 'بيانات غير صحيحة' }
  }
  const cleanReason = parsedReason.data

  const { data: updated, error } = await auth.adminDb
    .from('ads')
    .update({ status: 'rejected', rejected_reason: cleanReason })
    .eq('id', parsedId.data)
    .eq('status', 'pending')
    .select('id')
    .maybeSingle()

  if (error) return { ok: false, error: 'تعذر حفظ الرفض. راجع الصلاحيات وحاول تاني.' }
  if (!updated) return invalidTransition()

  await finishModeration(auth.adminDb, auth.ctx.userId, updated.id, 'ad.reject', { reason: cleanReason })
  await notifyAdOwner(auth.adminDb, updated.id, {
    title: 'طلب الإعلان يحتاج تعديل',
    body: `سبب الرفض: ${cleanReason}`,
    tag: `ad-${updated.id}-rejected`,
  })
  revalidatePath('/admin/ads')
  revalidatePath('/merchant/ads')
  revalidateTag('ads', 'default')
  return { ok: true, id: updated.id }
}

export async function pauseAd(id: string): Promise<Result> {
  const auth = await getModerationContext()
  if (!auth.ok) return { ok: false, error: auth.error }
  const parsedId = idSchema.safeParse(id)
  if (!parsedId.success) return { ok: false, error: 'معرّف الإعلان غير صحيح' }

  const { data: updated, error } = await auth.adminDb
    .from('ads')
    .update({ status: 'paused' })
    .eq('id', parsedId.data)
    .eq('status', 'active')
    .select('id')
    .maybeSingle()

  if (error) return { ok: false, error: 'تعذر إيقاف الإعلان. حاول تاني.' }
  if (!updated) return invalidTransition()
  await finishModeration(auth.adminDb, auth.ctx.userId, updated.id, 'ad.pause')
  await notifyAdOwner(auth.adminDb, updated.id, {
    title: 'تم إيقاف إعلانك مؤقتًا',
    body: 'أوقفت إدارة EAH عرض إعلانك مؤقتًا. تواصل مع الإدارة لمزيد من التفاصيل.',
    tag: `ad-${updated.id}-paused`,
  })
  revalidatePath('/admin/ads')
  revalidatePath('/merchant/ads')
  revalidateTag('ads', 'default')
  return { ok: true, id: updated.id }
}

export async function resumeAd(id: string, formData: FormData): Promise<Result> {
  const auth = await getModerationContext()
  if (!auth.ok) return { ok: false, error: auth.error }
  const parsedId = idSchema.safeParse(id)
  if (!parsedId.success) return { ok: false, error: 'معرّف الإعلان غير صحيح' }

  const parsed = approveSchema.safeParse({
    startsAt: String(formData.get('startsAt') ?? '').trim(),
    endsAt: String(formData.get('endsAt') ?? '').trim(),
  })
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'راجع موعد الإعلان' }
  }

  const { data: pausedAd, error: readError } = await auth.adminDb
    .from('ads')
    .select('slot_id, starts_at, ends_at')
    .eq('id', parsedId.data)
    .eq('status', 'paused')
    .maybeSingle()

  if (readError) {
    return { ok: false, error: 'تعذر التحقق من موعد الإعلان. حدّث الصفحة وحاول تاني.' }
  }
  if (!pausedAd) return invalidTransition()

  const { data: resumeSlot, error: slotReadError } = await auth.adminDb
    .from('ad_slots')
    .select('id, is_active')
    .eq('id', pausedAd.slot_id)
    .maybeSingle()
  const slotAvailability = resolveAdSlotApprovalAvailability({
    slot: resumeSlot ? { is_active: resumeSlot.is_active } : null,
    hasError: Boolean(slotReadError),
  })
  if (!slotAvailability.ok) {
    return {
      ok: false,
      error:
        slotAvailability.reason === 'read_error'
          ? 'تعذر التحقق من حالة مساحة الإعلان. حدّث الصفحة وحاول مرة أخرى.'
          : 'المساحة الإعلانية متوقفة أو غير موجودة. أعد تفعيلها قبل استئناف الإعلان.',
    }
  }

  const schedule = resolveAdApprovalSchedule({
    requestedStart: parsed.data.startsAt,
    requestedEnd: parsed.data.endsAt,
    existingStart: pausedAd.starts_at,
    existingEnd: pausedAd.ends_at,
    now: new Date(),
  })
  if (!schedule) {
    return {
      ok: false,
      error: 'راجع البداية والنهاية؛ لازم تكون النهاية بعد البداية ولم يمر موعدها.',
    }
  }

  // Compare the saved schedule as well as the paused state so an older admin
  // form cannot overwrite a newer schedule change from another session.
  let updateQuery = auth.adminDb
    .from('ads')
    .update({
      status: 'active',
      starts_at: schedule.startsAt.toISOString(),
      ends_at: schedule.endsAt?.toISOString() ?? null,
    })
    .eq('id', parsedId.data)
    .eq('slot_id', pausedAd.slot_id)
    .eq('status', 'paused')

  updateQuery = pausedAd.starts_at
    ? updateQuery.eq('starts_at', pausedAd.starts_at)
    : updateQuery.is('starts_at', null)
  updateQuery = pausedAd.ends_at
    ? updateQuery.eq('ends_at', pausedAd.ends_at)
    : updateQuery.is('ends_at', null)

  const { data: updated, error } = await updateQuery.select('id').maybeSingle()

  if (error) return { ok: false, error: 'تعذر استئناف الإعلان. حاول تاني.' }
  if (!updated) return invalidTransition()
  await finishModeration(auth.adminDb, auth.ctx.userId, updated.id, 'ad.resume', {
    starts_at: schedule.startsAt.toISOString(),
    ends_at: schedule.endsAt?.toISOString() ?? null,
    previous_starts_at: pausedAd.starts_at,
    previous_ends_at: pausedAd.ends_at,
  })
  await notifyAdOwner(auth.adminDb, updated.id, {
    title: 'تم استئناف إعلانك',
    body: 'عاد إعلانك إلى حالة العرض بموعده المحدّث. تابع حالته من لوحة الإعلانات.',
    tag: `ad-${updated.id}-resumed`,
  })
  revalidatePath('/admin/ads')
  revalidatePath('/merchant/ads')
  revalidateTag('ads', 'default')
  return { ok: true, id: updated.id }
}

export async function deleteAd(id: string): Promise<Result> {
  const auth = await getModerationContext()
  if (!auth.ok) return { ok: false, error: auth.error }
  const parsedId = idSchema.safeParse(id)
  if (!parsedId.success) return { ok: false, error: 'معرّف الإعلان غير صحيح' }

  const { data: deleted, error } = await auth.adminDb
    .from('ads')
    .delete()
    .eq('id', parsedId.data)
    .in('status', ['rejected', 'expired'])
    .select('id')
    .maybeSingle()

  if (error) return { ok: false, error: 'تعذر حذف الإعلان. حاول تاني.' }
  if (!deleted) return invalidTransition()
  await finishModeration(auth.adminDb, auth.ctx.userId, deleted.id, 'ad.delete')
  revalidatePath('/admin/ads')
  revalidatePath('/merchant/ads')
  revalidateTag('ads', 'default')
  return { ok: true, id: deleted.id }
}
