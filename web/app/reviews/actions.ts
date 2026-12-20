'use server'

import { revalidatePath, updateTag } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { reviewSchema, merchantReplySchema } from '@/lib/validations/review'
import { strictLimiter, checkRateLimit } from '@/lib/rate-limit'
import { createNotification } from '@/lib/notifications/server'
import { runBadgeChecks } from '@/lib/data/badges'
import { checkCanInteract, getStandingErrorMessage } from '@/lib/auth/standing'
import { isQaFixtureBusinessSlug } from '@/lib/data/published-business-pool'

// ═══════════════════════════════════════════════════════════
// EAH — Review Actions
// ═══════════════════════════════════════════════════════════

type ActionResult = { ok: true } | { ok: false; error: string }

// ─── إضافة تقييم جديد ───
export async function submitReview(
  businessId: string,
  slug: string,
  formData: FormData,
): Promise<ActionResult> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user || user.is_anonymous) return { ok: false, error: 'لازم تسجل أو تدخل بحساب مسجل الأول' }

  const privileged = createServiceClient()

  // Rate limit — 5 تقييمات / 15 دقيقة
  const rl = await checkRateLimit(strictLimiter, `review:${user.id}`, { failClosed: true })
  if (!rl.ok) return { ok: false, error: rl.error }

  // Standing check: restricted/suspended users cannot interact
  const standing = await checkCanInteract(user.id)
  if (!standing.can) {
    return { ok: false, error: getStandingErrorMessage(standing) }
  }

  const { data: publishedBusiness, error: businessError } = await privileged
    .from('businesses')
    .select('id, slug')
    .eq('id', businessId)
    .eq('is_published', true)
    .maybeSingle()
  if (businessError) return { ok: false, error: 'تعذر التحقق من النشاط. حاول مرة أخرى.' }
  if (
    !publishedBusiness ||
    publishedBusiness.slug !== slug ||
    isQaFixtureBusinessSlug(publishedBusiness.slug)
  ) {
    return { ok: false, error: 'التقييم متاح على الأنشطة المنشورة فقط.' }
  }

  const { data: ownedBusiness, error: ownerError } = await privileged
    .from('businesses')
    .select('id')
    .eq('id', businessId)
    .eq('owner_profile_id', user.id)
    .maybeSingle()
  if (ownerError) return { ok: false, error: 'تعذر التحقق من ملكية النشاط. حاول مرة أخرى.' }
  if (ownedBusiness) return { ok: false, error: 'مينفعش تقيّم نشاطك بنفسك.' }

  const { data: existing, error: existingError } = await privileged
    .from('business_reviews')
    .select('id')
    .eq('business_id', businessId)
    .eq('user_id', user.id)
    .maybeSingle()

  if (existingError) {
    return { ok: false, error: 'تعذر التحقق من التقييم السابق. حاول مرة أخرى.' }
  }
  if (existing) return { ok: false, error: 'قيّمت النشاط ده قبل كده' }

  const dimensionsRaw = formData.get('dimensions')?.toString() ?? '{}'
  let dimensions: Record<string, number> = {}
  try {
    const parsedJson = JSON.parse(dimensionsRaw)
    if (parsedJson && typeof parsedJson === 'object') {
      dimensions = parsedJson as Record<string, number>
    }
  } catch {
    return { ok: false, error: 'بيانات الأبعاد غلط' }
  }

  const raw = {
    dimensions,
    comment: formData.get('comment')?.toString() ?? '',
  }

  const parsed = reviewSchema.safeParse(raw)
  if (!parsed.success) {
    const first = parsed.error.issues[0]
    return { ok: false, error: first?.message ?? 'بيانات غلط' }
  }

  const data = parsed.data

  // Only a delivered platform order can produce a transaction-verified review.
  // Fail closed if the order history cannot be checked.
  const { data: deliveredOrder, error: orderLookupError } = await supabase
    .from('order_requests')
    .select('id')
    .eq('business_id', businessId)
    .eq('customer_profile_id', user.id)
    .eq('status', 'delivered')
    .limit(1)
    .maybeSingle()

  if (orderLookupError) {
    return { ok: false, error: 'مش قادرين نتحقق من اكتمال الطلب دلوقتي. حاول مرة أخرى.' }
  }
  if (!deliveredOrder) {
    return { ok: false, error: 'تقدر تقيّم النشاط بعد اكتمال طلب مسجل على EAH.' }
  }

  // The table has no browser write grants. The service client is created
  // only after the authenticated user, public non-QA business, ownership,
  // standing, rate-limit, schema, and delivered-order checks above.
  // Database triggers independently force pending status and recompute
  // transaction verification/quality metadata.
  const { error } = await privileged.from('business_reviews').insert({
    business_id: businessId,
    user_id: user.id,
    dimensions: data.dimensions,
    comment: data.comment,
    status: 'pending',
  })

  if (error) {
    if (error.code === '23505') return { ok: false, error: 'قيّمت النشاط ده قبل كده' }
    console.error('[review] insert failed:', error.message)
    return { ok: false, error: 'تعذر حفظ التقييم الآن. حاول مرة أخرى.' }
  }

  // سجّل activity (comment) — trigger هيحدّث impact_score تلقائياً
  await supabase.from('business_activities').insert({
    business_id: businessId,
    user_id: user.id,
    activity_type: 'comment',
    metadata: { review_id: null },
  })

  // إشعار للبايع المرتبط بالنشاط
  const { data: biz } = await privileged
    .from('businesses')
    .select('owner_profile_id, name')
    .eq('id', businessId)
    .maybeSingle()

  if (biz?.owner_profile_id) {
    void createNotification({
      userId: biz.owner_profile_id,
      type: 'review',
      title: 'تقييم جديد على نشاطك',
      body: `${biz.name}: حد كتب تقييم جديد — افتح صفحتك عشان تشوف التفاصيل وترد`,
      deepLink: `/businesses/${slug}#reviews-section`,
      pushTag: 'review',
    }).catch(() => {})
  }

  revalidatePath(`/businesses/${slug}`)

  // فحص الشارات (fire-and-forget)
  void runBadgeChecks(user.id).catch(() => {})

  return { ok: true }
}

// ─── رد البايع ───
export async function replyToReview(
  reviewId: string,
  businessSlug: string,
  formData: FormData,
): Promise<ActionResult> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user || user.is_anonymous) return { ok: false, error: 'لازم تسجل أو تدخل بحساب مسجل الأول' }

  // Rate limit — 5 ردود / 15 دقيقة
  const rl = await checkRateLimit(strictLimiter, `reply:${user.id}`, { failClosed: true })
  if (!rl.ok) return { ok: false, error: rl.error }

  // Standing check: restricted/suspended merchants cannot reply
  const standing = await checkCanInteract(user.id)
  if (!standing.can) {
    return { ok: false, error: getStandingErrorMessage(standing) }
  }

  const parsed = merchantReplySchema.safeParse({
    reply: formData.get('reply')?.toString() ?? '',
  })
  if (!parsed.success) {
    const first = parsed.error.issues[0]
    return { ok: false, error: first?.message ?? 'بيانات غلط' }
  }

  const privileged = createServiceClient()
  const { data: review, error: reviewLookupError } = await privileged
    .from('business_reviews')
    .select('id, business_id, user_id, status, merchant_reply')
    .eq('id', reviewId)
    .maybeSingle()

  if (reviewLookupError) return { ok: false, error: 'تعذر التحقق من التقييم. حاول مرة أخرى.' }
  if (!review) return { ok: false, error: 'التقييم مش موجود' }
  if (review.status !== 'approved') return { ok: false, error: 'الرد متاح بعد اعتماد التقييم من الإدارة' }
  if (review.merchant_reply) return { ok: false, error: 'رديت على التقييم ده قبل كده' }

  const { data: linkedBusiness, error: businessLookupError } = await privileged
    .from('businesses')
    .select('owner_profile_id, slug, is_published')
    .eq('id', review.business_id)
    .maybeSingle()

  if (businessLookupError) return { ok: false, error: 'تعذر التحقق من النشاط. حاول مرة أخرى.' }
  if (
    !linkedBusiness ||
    linkedBusiness.is_published !== true ||
    isQaFixtureBusinessSlug(linkedBusiness.slug)
  ) {
    return { ok: false, error: 'التقييم غير متاح' }
  }
  if (linkedBusiness.owner_profile_id !== user.id) {
    return { ok: false, error: 'مش البايع المرتبط بالنشاط' }
  }

  const { data: updatedReview, error } = await privileged
    .from('business_reviews')
    .update({
      merchant_reply: parsed.data.reply,
      merchant_reply_at: new Date().toISOString(),
      merchant_reply_by: user.id,
    })
    .eq('id', reviewId)
    .eq('business_id', review.business_id)
    .eq('status', 'approved')
    .is('merchant_reply', null)
    .select('id')
    .maybeSingle()

  if (error) {
    console.error('[review-reply] update failed:', error.message)
    return { ok: false, error: 'تعذر حفظ الرد الآن. حاول مرة أخرى.' }
  }
  if (!updatedReview) return { ok: false, error: 'لم يتم حفظ الرد؛ ربما سبق الرد على هذا التقييم' }

  // إشعار لصاحب التقييم — user_id was fetched through the server-only lookup above.
  if (review.user_id) {
    void createNotification({
      userId: review.user_id,
      type: 'review_reply',
      title: 'رد البايع المرتبط بالنشاط على تقييمك',
      body: 'شوف رده على تقييمك — يمكن يجاوب على استفسارك',
      deepLink: `/businesses/${linkedBusiness.slug}#reviews-section`,
      pushTag: 'review-reply',
    }).catch(() => {})
  }

  // The public review projection is independently cached with the `reviews` tag.
  // Expire it immediately so the new merchant reply is visible on the next read.
  updateTag('reviews')
  updateTag('businesses')
  revalidatePath(`/businesses/${linkedBusiness.slug}`)
  return { ok: true }
}
