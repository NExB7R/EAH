'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { createBulkNotifications } from '@/lib/notifications/server'
import { strictLimiter, checkRateLimit } from '@/lib/rate-limit'
import { hasActivePaidPlanFeature } from '@/lib/plan-entitlements'

// ═══════════════════════════════════════════════════════════
// EAH — Merchant Offers Actions
// ═══════════════════════════════════════════════════════════

type ActionResult = { ok: true; id?: string } | { ok: false; error: string }

const offerSchema = z
  .object({
    title: z.string().min(3).max(80),
    description: z.string().max(400).optional().or(z.literal('')),
    price: z
      .string()
      .optional()
      .transform((v) => (v && v.trim() !== '' ? Number(v) : null))
      .refine((v) => v === null || (v >= 0 && Number.isFinite(v)), 'سعر غير صحيح'),
    startsAt: z.string().optional().or(z.literal('')),
    endsAt: z.string().optional().or(z.literal('')),
    isPublished: z.boolean().default(true),
  })
  .refine(
    (v) => {
      if (!v.startsAt || !v.endsAt) return true
      return new Date(v.endsAt) >= new Date(v.startsAt)
    },
    { message: 'تاريخ الانتهاء لازم يكون بعد البداية' },
  )

async function myBusiness() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user || user.is_anonymous) return { ok: false as const, error: 'لازم تسجل دخول' }

  const { data: biz } = await supabase
    .from('businesses')
    .select('id, slug, name, owner_profile_id')
    .eq('owner_profile_id', user.id)
    .limit(1)
    .maybeSingle()

  if (!biz) return { ok: false as const, error: 'مفيش نشاط مرتبط بحسابك' }
  return { ok: true as const, supabase, userId: user.id, biz }
}

type OfferContext = Extract<Awaited<ReturnType<typeof myBusiness>>, { ok: true }>

async function hasPaidOffersAccess(ctx: OfferContext): Promise<boolean> {
  const now = new Date().toISOString()
  const { data, error } = await ctx.supabase
    .from('business_subscriptions')
    .select(
      'status, is_trial, starts_at, expires_at, plan:subscription_plans(price_egp, features, is_active)',
    )
    .eq('business_id', ctx.biz.id)
    .eq('status', 'active')
    .eq('is_trial', false)
    .or(`starts_at.is.null,starts_at.lte.${now}`)
    .or(`expires_at.is.null,expires_at.gt.${now}`)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error || !data) return false

  const relation = data.plan as unknown as
    | { price_egp: number | string | null; features: unknown; is_active: boolean }
    | { price_egp: number | string | null; features: unknown; is_active: boolean }[]
    | null
  const plan = Array.isArray(relation) ? (relation[0] ?? null) : relation

  return hasActivePaidPlanFeature(
    {
      status: data.status,
      is_trial: data.is_trial,
      starts_at: data.starts_at,
      expires_at: data.expires_at,
      plan,
    },
    'offers_gallery',
  )
}

async function checkOfferRateLimit(userId: string): Promise<ActionResult | null> {
  const result = await checkRateLimit(strictLimiter, `merchant-offers:${userId}`, {
    failClosed: true,
  })
  return result.ok ? null : { ok: false, error: result.error }
}

// ─── إنشاء ───
export async function createOffer(formData: FormData): Promise<ActionResult> {
  const ctx = await myBusiness()
  if (!ctx.ok) return { ok: false, error: ctx.error }

  const rateLimitError = await checkOfferRateLimit(ctx.userId)
  if (rateLimitError) return rateLimitError

  if (!(await hasPaidOffersAccess(ctx))) {
    return {
      ok: false,
      error: 'إدارة العروض متاحة للباقة التي تتضمن ميزة العروض بعد اعتماد الاشتراك وسريانه.',
    }
  }

  const parsed = offerSchema.safeParse({
    title: String(formData.get('title') ?? '').trim(),
    description: String(formData.get('description') ?? '').trim(),
    price: String(formData.get('price') ?? '').trim(),
    startsAt: String(formData.get('startsAt') ?? '').trim(),
    endsAt: String(formData.get('endsAt') ?? '').trim(),
    isPublished: formData.get('isPublished') === 'on',
  })

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'بيانات غير صحيحة' }
  }

  const d = parsed.data

  const { data, error } = await ctx.supabase
    .from('offers')
    .insert({
      business_id: ctx.biz.id,
      title: d.title,
      description: d.description || null,
      price: d.price,
      starts_at: d.startsAt || null,
      ends_at: d.endsAt || null,
      is_published: d.isPublished,
    })
    .select('id')
    .single()

  if (error) return { ok: false, error: 'تعذر تنفيذ العملية. حاول مرة أخرى.' }

  // إشعار المتابعين (لو منشور)
  if (d.isPublished) {
    const { data: followers } = await ctx.supabase
      .from('business_follows')
      .select('user_id')
      .eq('business_id', ctx.biz.id)

    const userIds = (followers ?? []).map((f) => f.user_id)
    if (userIds.length > 0) {
      try {
        await createBulkNotifications({
          userIds,
          type: 'offer_new',
          title: `عرض جديد من ${ctx.biz.name}`,
          body: d.title,
          deepLink: `/businesses/${ctx.biz.slug}#offers`,
          pushTag: `offer-${data.id}`,
        })
      } catch (notificationError) {
        // Offer creation is committed; do not report it as failed because
        // delivery failed. Log the issue for internal follow-up.
        console.error(
          '[merchant-offers] follower notification failed:',
          notificationError instanceof Error ? notificationError.message : 'unknown error',
        )
      }
    }
  }

  revalidatePath('/merchant/offers')
  revalidatePath('/offers')
  revalidatePath(`/businesses/${ctx.biz.slug}`)
  revalidatePath('/')

  return { ok: true, id: data.id }
}

// ─── تعديل ───
export async function deleteOffer(offerId: string): Promise<ActionResult> {
  const ctx = await myBusiness()
  if (!ctx.ok) return { ok: false, error: ctx.error }

  const { error } = await ctx.supabase
    .from('offers')
    .delete()
    .eq('id', offerId)
    .eq('business_id', ctx.biz.id)

  if (error) return { ok: false, error: 'تعذر تنفيذ العملية. حاول مرة أخرى.' }

  revalidatePath('/merchant/offers')
  revalidatePath('/offers')
  revalidatePath(`/businesses/${ctx.biz.slug}`)
  return { ok: true }
}

// ─── تبديل النشر ───
export async function toggleOfferPublish(offerId: string, publish: boolean): Promise<ActionResult> {
  const ctx = await myBusiness()
  if (!ctx.ok) return { ok: false, error: ctx.error }

  const rateLimitError = await checkOfferRateLimit(ctx.userId)
  if (rateLimitError) return rateLimitError

  if (publish && !(await hasPaidOffersAccess(ctx))) {
    return {
      ok: false,
      error: 'نشر العروض يحتاج اشتراكًا ساريًا يتضمن ميزة العروض.',
    }
  }

  const parsedId = z.string().uuid().safeParse(offerId)
  if (!parsedId.success) return { ok: false, error: 'معرّف العرض غير صحيح' }

  let updateQuery = ctx.supabase
    .from('offers')
    .update({ is_published: publish })
    .eq('id', parsedId.data)
    .eq('business_id', ctx.biz.id)

  // Expired offers may still be unpublished or deleted, but cannot be
  // republished after their end date.
  if (publish) {
    const now = new Date().toISOString()
    updateQuery = updateQuery.or(`ends_at.is.null,ends_at.gt.${now}`)
  }

  const { data: updated, error } = await updateQuery
    .select('id')
    .maybeSingle()

  if (error) return { ok: false, error: 'تعذر تنفيذ العملية. حاول مرة أخرى.' }
  if (!updated) return { ok: false, error: 'العرض منتهي أو غير موجود؛ لا يمكن نشره.' }

  revalidatePath('/merchant/offers')
  revalidatePath('/offers')
  return { ok: true }
}
