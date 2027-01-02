'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import { z } from 'zod'
import { strictLimiter, checkRateLimit } from '@/lib/rate-limit'
import { parseCairoLocalDateTime } from '@/lib/utils/timezone'
import { logAudit } from '@/lib/logging/audit'
import { createServiceClient } from '@/lib/supabase/service'
import { requireMerchantBusiness } from '@/lib/auth/merchant'

type Result = { ok: true; id?: string } | { ok: false; error: string }

function isSafeHttpUrl(value: string | undefined): boolean {
  if (!value) return true
  try {
    const url = new URL(value)
    return (
      (url.protocol === 'http:' || url.protocol === 'https:') &&
      url.hostname.length > 0 &&
      !url.username &&
      !url.password
    )
  } catch {
    return false
  }
}

const optionalHttpUrl = z
  .string()
  .max(500)
  .optional()
  .or(z.literal(''))
  .refine(isSafeHttpUrl, { message: 'الرابط لازم يكون رابط ويب يبدأ بـ http أو https' })

const optionalDateTime = z
  .string()
  .optional()
  .or(z.literal(''))
  .refine((value) => !value || parseCairoLocalDateTime(value) !== null, {
    message: 'صيغة التاريخ غير صحيحة',
  })

const adIdSchema = z.string().uuid('معرّف الإعلان غير صحيح')

const schema = z
  .object({
    slotId: z.string().uuid('اختر مكان الإعلان'),
    title: z.string().trim().min(2, 'العنوان قصير').max(80),
    imageUrl: optionalHttpUrl,
    linkUrl: optionalHttpUrl,
    startsAt: optionalDateTime,
    endsAt: optionalDateTime,
  })
  .refine(
    (value) => {
      const start = value.startsAt ? parseCairoLocalDateTime(value.startsAt)?.getTime() : Date.now()
      if (start === undefined || !Number.isFinite(start)) return false
      if (!value.endsAt) return true
      const end = parseCairoLocalDateTime(value.endsAt)?.getTime()
      return end !== undefined && Number.isFinite(end) && end > start
    },
    { message: 'موعد الانتهاء لازم يكون بعد بداية الإعلان' },
  )

async function recordAdAudit(
  adminDb: ReturnType<typeof createServiceClient>,
  input: {
    actorUserId: string
    action: string
    entityId: string
    beforeData?: Record<string, unknown> | null
    afterData?: Record<string, unknown> | null
  },
) {
  await logAudit(adminDb, { ...input, entityType: 'advertisement' })
}

type MerchantContext = Extract<Awaited<ReturnType<typeof requireMerchantBusiness>>, { ok: true }>

async function getVerifiedMerchantAdDb(ctx: MerchantContext) {
  let adminDb: ReturnType<typeof createServiceClient>
  try {
    adminDb = createServiceClient()
  } catch {
    return { ok: false as const, error: 'خدمة الإعلانات غير متاحة مؤقتًا' }
  }

  const [businessResult, roleResult] = await Promise.all([
    adminDb
      .from('businesses')
      .select('id, owner_profile_id')
      .eq('id', ctx.biz.id)
      .eq('owner_profile_id', ctx.userId)
      .maybeSingle(),
    adminDb.from('user_roles').select('role').eq('user_id', ctx.userId).maybeSingle(),
  ])

  if (businessResult.error || roleResult.error) {
    return { ok: false as const, error: 'تعذر إعادة التحقق من صلاحيات صاحب النشاط والنشاط' }
  }
  if (!businessResult.data || roleResult.data?.role !== 'merchant') {
    return { ok: false as const, error: 'صلاحية صاحب النشاط أو ملكية النشاط اتغيرت. حدّث الصفحة.' }
  }

  return { ok: true as const, adminDb }
}

async function myBiz() {
  return requireMerchantBusiness()
}

export async function requestAd(formData: FormData): Promise<Result> {
  const ctx = await myBiz()
  if (!ctx.ok) return { ok: false, error: ctx.error }

  const rateLimit = await checkRateLimit(strictLimiter, `merchant-ad-request:${ctx.userId}`, {
    failClosed: true,
  })
  if (!rateLimit.ok) return { ok: false, error: rateLimit.error }

  const parsed = schema.safeParse({
    slotId: String(formData.get('slotId') ?? '').trim(),
    title: String(formData.get('title') ?? '').trim(),
    imageUrl: String(formData.get('imageUrl') ?? '').trim(),
    linkUrl: String(formData.get('linkUrl') ?? '').trim(),
    startsAt: String(formData.get('startsAt') ?? '').trim(),
    endsAt: String(formData.get('endsAt') ?? '').trim(),
  })

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'بيانات غير صحيحة' }
  }

  const d = parsed.data
  const verified = await getVerifiedMerchantAdDb(ctx)
  if (!verified.ok) return { ok: false, error: verified.error }
  const adminDb = verified.adminDb

  const { data: slot, error: slotError } = await adminDb
    .from('ad_slots')
    .select('id')
    .eq('id', d.slotId)
    .eq('is_active', true)
    .maybeSingle()

  if (slotError) return { ok: false, error: 'تعذر التحقق من مكان الإعلان. حاول مرة تانية.' }
  if (!slot) return { ok: false, error: 'مكان الإعلان غير متاح حاليًا. اختار مكانًا آخر.' }

  // The live ads table intentionally grants no direct browser-role writes.
  // Identity, merchant role, exact ownership and active slot were rechecked above.
  // The live schema requires starts_at; do not send NULL for an empty form field.
  const startDate = d.startsAt ? parseCairoLocalDateTime(d.startsAt) : new Date()
  const endDate = d.endsAt ? parseCairoLocalDateTime(d.endsAt) : null
  if (!startDate || (d.endsAt && !endDate)) {
    return { ok: false, error: 'صيغة التاريخ غير صحيحة' }
  }
  const startsAt = startDate.toISOString()
  const endsAt = endDate?.toISOString() ?? null

  const { data, error } = await adminDb
    .from('ads')
    .insert({
      slot_id: slot.id,
      business_id: ctx.biz.id,
      owner_profile_id: ctx.userId,
      title: d.title,
      image_url: d.imageUrl || null,
      link_url: d.linkUrl || null,
      starts_at: startsAt,
      ends_at: endsAt,
      status: 'pending',
      rejected_reason: null,
    })
    .select('id')
    .single()

  if (error || !data) {
    console.error('[merchant-ads] request insert failed:', error?.message ?? 'no row returned')
    return { ok: false, error: 'تعذر حفظ طلب الإعلان. راجع البيانات وحاول مرة تانية.' }
  }

  await recordAdAudit(adminDb, {
    actorUserId: ctx.userId,
    action: 'ad.request',
    entityId: data.id,
    afterData: { business_id: ctx.biz.id, slot_id: slot.id, status: 'pending' },
  })

  const { createNotification } = await import('@/lib/notifications/server')
  const { data: admins, error: adminsError } = await adminDb
    .from('user_roles')
    .select('user_id')
    .eq('role', 'super_admin')

  if (adminsError) {
    console.error(
      '[merchant-ads] could not load admin notification recipients:',
      adminsError.message,
    )
  }
  if (admins && admins.length > 0) {
    await Promise.allSettled(
      admins.map((admin) =>
        createNotification({
          userId: admin.user_id,
          type: 'admin',
          title: 'إعلان جديد بانتظار المراجعة',
          body: `من نشاط — "${d.title}"`,
          deepLink: '/admin/ads',
          pushTag: `ad-request-${data.id}`,
        }),
      ),
    )
  }

  revalidatePath('/merchant/ads')
  revalidatePath('/admin/ads')
  revalidateTag('ads', 'default')
  return { ok: true, id: data.id }
}

export async function cancelMyAd(id: string): Promise<Result> {
  const parsedId = adIdSchema.safeParse(id)
  if (!parsedId.success) return { ok: false, error: 'معرّف الإعلان غير صحيح' }

  const ctx = await myBiz()
  if (!ctx.ok) return { ok: false, error: ctx.error }

  const rateLimit = await checkRateLimit(strictLimiter, `merchant-ad-cancel:${ctx.userId}`, {
    failClosed: true,
  })
  if (!rateLimit.ok) return { ok: false, error: rateLimit.error }

  const verified = await getVerifiedMerchantAdDb(ctx)
  if (!verified.ok) return { ok: false, error: verified.error }
  const adminDb = verified.adminDb

  const { data: ad, error: lookupError } = await adminDb
    .from('ads')
    .select('status')
    .eq('id', parsedId.data)
    .eq('business_id', ctx.biz.id)
    .eq('owner_profile_id', ctx.userId)
    .single()

  if (lookupError) {
    if (lookupError.code === 'PGRST116') return { ok: false, error: 'الإعلان مش موجود' }
    return { ok: false, error: 'تعذر التحقق من حالة الإعلان. حاول مرة تانية.' }
  }
  if (!ad) return { ok: false, error: 'الإعلان مش موجود' }
  if (ad.status !== 'pending' && ad.status !== 'rejected') {
    return { ok: false, error: 'مش ممكن تمسح إعلان نشط أو موافق عليه' }
  }

  // Recheck id, exact owner, activity and cancellable state in the DELETE itself.
  const { data: deleted, error } = await adminDb
    .from('ads')
    .delete()
    .eq('id', parsedId.data)
    .eq('business_id', ctx.biz.id)
    .eq('owner_profile_id', ctx.userId)
    .in('status', ['pending', 'rejected'])
    .select('id')
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      return {
        ok: false,
        error: 'لم يتم إلغاء الإعلان؛ ربما تغيرت حالته أو لم تعد صلاحية الحذف متاحة.',
      }
    }
    return { ok: false, error: 'تعذر إلغاء طلب الإعلان. حاول مرة تانية.' }
  }
  if (!deleted) {
    return {
      ok: false,
      error: 'لم يتم إلغاء الإعلان؛ ربما تغيرت حالته أو لم تعد صلاحية الحذف متاحة.',
    }
  }

  await recordAdAudit(adminDb, {
    actorUserId: ctx.userId,
    action: 'ad.cancel',
    entityId: deleted.id,
    beforeData: { business_id: ctx.biz.id, status: ad.status },
  })

  revalidatePath('/merchant/ads')
  revalidatePath('/admin/ads')
  revalidateTag('ads', 'default')
  return { ok: true }
}
