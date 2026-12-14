'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { commentImageUrlsSchema, commentSchema } from '@/lib/validations/comment'
import { isOwnedCommentImageUrl } from '@/lib/comment-image-ownership'
import { strictLimiter, checkRateLimit } from '@/lib/rate-limit'
import { createNotification } from '@/lib/notifications/server'
import { getRootCommentId, getThreadFollowers } from '@/lib/data/comments'
import { checkCanInteract, getStandingErrorMessage } from '@/lib/auth/standing'
import { isQaFixtureBusinessSlug } from '@/lib/data/published-business-pool'

type ActionResult = { ok: true } | { ok: false; error: string }

async function isPublicNonFixtureBusiness(
  businessId: string,
  slug: string,
): Promise<boolean> {
  let privileged: ReturnType<typeof createServiceClient>
  try {
    privileged = createServiceClient()
  } catch {
    return false
  }
  const { data, error } = await privileged
    .from('businesses')
    .select('id, slug')
    .eq('id', businessId)
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle()

  return !error && !!data && !isQaFixtureBusinessSlug(data.slug)
}

async function isPublicNonFixtureComment(
  commentId: string,
  slug: string,
): Promise<boolean> {
  let privileged: ReturnType<typeof createServiceClient>
  try {
    privileged = createServiceClient()
  } catch {
    return false
  }
  const { data, error } = await privileged
    .from('business_comments')
    .select('business_id')
    .eq('id', commentId)
    .eq('status', 'approved')
    .maybeSingle()

  if (error || !data) return false
  return isPublicNonFixtureBusiness(data.business_id, slug)
}

// ─── إنشاء تعليق ───
export async function createComment(
  businessId: string,
  slug: string,
  formData: FormData,
): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user || user.is_anonymous) return { ok: false, error: 'لازم تسجل أو تدخل بحساب مسجل الأول' }

  const rl = await checkRateLimit(strictLimiter, `comment:${user.id}`, { failClosed: true })
  if (!rl.ok) return { ok: false, error: rl.error }

  // Standing check: restricted/suspended users cannot interact
  const standing = await checkCanInteract(user.id)
  if (!standing.can) {
    return { ok: false, error: getStandingErrorMessage(standing) }
  }

  if (!(await isPublicNonFixtureBusiness(businessId, slug))) {
    return { ok: false, error: 'التعليق متاح على الأنشطة المنشورة فقط' }
  }

  const parentId = formData.get('parent_id')?.toString() || null
  if (parentId) {
    const { data: parent, error: parentError } = await supabase
      .from('business_comments')
      .select('id')
      .eq('id', parentId)
      .eq('business_id', businessId)
      .eq('status', 'approved')
      .maybeSingle()

    if (parentError) {
      console.error('[comment] parent validation failed:', parentError.message)
      return { ok: false, error: 'تعذر التحقق من التعليق الأصلي. حاول مرة أخرى.' }
    }
    if (!parent) return { ok: false, error: 'الرد متاح على تعليق معتمد في نفس النشاط فقط' }
  }
  const imageUrlsRaw = formData.get('image_urls')?.toString() ?? '[]'
  let imageUrls: string[]
  try {
    const parsedJson: unknown = JSON.parse(imageUrlsRaw)
    const parsedImages = commentImageUrlsSchema.safeParse(parsedJson)
    if (!parsedImages.success) {
      return { ok: false, error: 'صور التعليق غير صحيحة أو تجاوزت الحد المسموح.' }
    }
    imageUrls = parsedImages.data

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME ?? ''
    if (imageUrls.some((url) => !isOwnedCommentImageUrl(url, user.id, cloudName))) {
      return { ok: false, error: 'صور التعليق لازم تكون من الصور اللي رفعتها من حسابك.' }
    }
  } catch {
    return { ok: false, error: 'بيانات صور التعليق غير صحيحة.' }
  }

  const parsed = commentSchema.safeParse({
    content: formData.get('content')?.toString() ?? '',
    parent_id: parentId,
  })
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'بيانات غلط' }
  }

  const { data: created, error } = await supabase
    .from('business_comments')
    .insert({
      business_id: businessId,
      user_id: user.id,
      parent_id: parsed.data.parent_id ?? null,
      content: parsed.data.content,
      image_urls: imageUrls,
    })
    .select('id')
    .single()

  if (error) return { ok: false, error: 'تعذر حفظ التعليق. حاول مرة أخرى.' }

  // ─── Auto-subscribe: كاتب التعليق يتابع الـ thread تلقائياً ───
  const rootId = parsed.data.parent_id
    ? await getRootCommentId(parsed.data.parent_id)
    : (created?.id ?? null)

  if (rootId) {
    await supabase.from('comment_thread_follows').upsert(
      {
        user_id: user.id,
        root_comment_id: rootId,
        business_id: businessId,
      },
      { onConflict: 'user_id,root_comment_id', ignoreDuplicates: true },
    )
  }

  // ─── Notify كل متابعين الـ thread (ماعدا الكاتب) ───
  if (rootId) {
    const followers = await getThreadFollowers(rootId)
    const toNotify = followers.filter((fid) => fid !== user.id)

    // معلومات النشاط للـ deep link
    let bizInfo: { name: string } | null = null
    try {
      const { data } = await createServiceClient()
        .from('businesses')
        .select('name')
        .eq('id', businessId)
        .maybeSingle()
      bizInfo = data
    } catch {
      // Notification enrichment must not undo a successfully saved comment.
    }

    for (const fid of toNotify) {
      void createNotification({
        userId: fid,
        type: 'comment_reply',
        title: 'رد جديد في نقاش متابعه',
        body: `${bizInfo?.name ?? 'نشاط'}: حد رد في نقاش انت مشارك فيه`,
        deepLink: `/businesses/${slug}#comments-section`,
        push: true,
        pushTag: `comment-thread-${rootId}`,
      }).catch(() => {})
    }
  }

  // ─── إشعار لصاحب التعليق الأصلي (لو مش في followers — للحالة القصوى) ───
  if (parsed.data.parent_id) {
    const { data: parent } = await supabase
      .from('business_comments')
      .select('user_id')
      .eq('id', parsed.data.parent_id)
      .maybeSingle()

    if (parent?.user_id && parent.user_id !== user.id && !rootId) {
      void createNotification({
        userId: parent.user_id,
        type: 'comment_reply',
        title: 'حد رد على تعليقك',
        body: 'افتح النشاط عشان تشوف الرد',
        deepLink: `/businesses/${slug}#comments-section`,
        pushTag: 'comment-reply',
      }).catch(() => {})
    }
  }

  // إشعار للتاجر المرتبط بالنشاط (إذا لم يكن هو كاتب التعليق)
  let biz: { owner_profile_id: string | null; name: string } | null = null
  try {
    const { data } = await createServiceClient()
      .from('businesses')
      .select('owner_profile_id, name')
      .eq('id', businessId)
      .maybeSingle()
    biz = data
  } catch {
    // Notification enrichment must not undo a successfully saved comment.
  }

  if (biz?.owner_profile_id && biz.owner_profile_id !== user.id && !parsed.data.parent_id) {
    void createNotification({
      userId: biz.owner_profile_id,
      type: 'comment',
      title: 'تعليق جديد على نشاطك',
      body: `${biz.name}: حد كتب تعليق`,
      deepLink: `/businesses/${slug}#comments-section`,
      pushTag: 'comment',
    }).catch(() => {})
  }

  // activity
  await supabase.from('business_activities').insert({
    business_id: businessId,
    user_id: user.id,
    activity_type: 'comment',
    metadata: { comment_id: created?.id ?? null },
  })

  revalidatePath(`/businesses/${slug}`)
  return { ok: true }
}

// ─── إعجاب ───
export async function likeComment(commentId: string, slug: string): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user || user.is_anonymous) return { ok: false, error: 'لازم تسجل أو تدخل بحساب مسجل الأول' }

  const standing = await checkCanInteract(user.id)
  if (!standing.can) return { ok: false, error: getStandingErrorMessage(standing) }

  if (!(await isPublicNonFixtureComment(commentId, slug))) {
    return { ok: false, error: 'التعليق غير متاح' }
  }

  const { error } = await supabase
    .from('comment_likes')
    .insert({ comment_id: commentId, user_id: user.id })

  if (error && error.code !== '23505') {
    console.error('[comment-like] insert failed:', error.message)
    return { ok: false, error: 'تعذر تسجيل الإعجاب. حاول مرة أخرى.' }
  }

  revalidatePath(`/businesses/${slug}`)
  return { ok: true }
}

// ─── إلغاء إعجاب ───
export async function unlikeComment(commentId: string, slug: string): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user || user.is_anonymous) return { ok: false, error: 'لازم تسجل أو تدخل بحساب مسجل الأول' }

  if (!(await isPublicNonFixtureComment(commentId, slug))) {
    return { ok: false, error: 'التعليق غير متاح' }
  }

  const { error } = await supabase
    .from('comment_likes')
    .delete()
    .eq('comment_id', commentId)
    .eq('user_id', user.id)

  if (error) {
    console.error('[comment-like] delete failed:', error.message)
    return { ok: false, error: 'تعذر إلغاء الإعجاب. حاول مرة أخرى.' }
  }

  revalidatePath(`/businesses/${slug}`)
  return { ok: true }
}

// ─── حذف تعليق ───
export async function deleteComment(commentId: string, slug: string): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user || user.is_anonymous) return { ok: false, error: 'لازم تسجل أو تدخل بحساب مسجل الأول' }

  const { data: existing, error: lookupError } = await supabase
    .from('business_comments')
    .select('id, business_id')
    .eq('id', commentId)
    .eq('user_id', user.id)
    .maybeSingle()

  if (lookupError) {
    console.error('[comment] delete lookup failed:', lookupError.message)
    return { ok: false, error: 'تعذر التحقق من التعليق. حاول مرة أخرى.' }
  }
  if (!existing) return { ok: false, error: 'التعليق مش موجود أو مش بتاعك' }
  if (!(await isPublicNonFixtureBusiness(existing.business_id, slug))) {
    return { ok: false, error: 'التعليق غير متاح' }
  }

  const { count, error } = await supabase
    .from('business_comments')
    .update({ status: 'deleted' }, { count: 'exact' })
    .eq('id', commentId)
    .eq('user_id', user.id)
    .eq('status', 'approved')

  if (error) {
    console.error('[comment] soft delete failed:', error.message)
    return { ok: false, error: 'تعذر حذف التعليق. حاول مرة أخرى.' }
  }
  if (count !== 1) return { ok: false, error: 'التعليق مش متاح للحذف دلوقتي.' }

  revalidatePath(`/businesses/${slug}`)
  return { ok: true }
}

// ─── تعديل تعليق (خلال 15 دقيقة) ───
export async function editComment(
  commentId: string,
  slug: string,
  formData: FormData,
): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user || user.is_anonymous) return { ok: false, error: 'لازم تسجل أو تدخل بحساب مسجل الأول' }

  const { data: existing, error: existingError } = await supabase
    .from('business_comments')
    .select('user_id, business_id, created_at')
    .eq('id', commentId)
    .maybeSingle()

  if (existingError) {
    console.error('[comment] edit lookup failed:', existingError.message)
    return { ok: false, error: 'تعذر التحقق من التعليق. حاول مرة أخرى.' }
  }
  if (!existing) return { ok: false, error: 'التعليق مش موجود' }
  if (existing.user_id !== user.id) return { ok: false, error: 'مش تعليقك' }
  if (!(await isPublicNonFixtureBusiness(existing.business_id, slug))) {
    return { ok: false, error: 'التعليق غير متاح' }
  }

  const ageMs = Date.now() - new Date(existing.created_at).getTime()
  if (!Number.isFinite(ageMs) || ageMs < 0 || ageMs > 15 * 60 * 1000) {
    return { ok: false, error: 'التعديل مسموح خلال 15 دقيقة فقط' }
  }

  const parsed = commentSchema.safeParse({
    content: formData.get('content')?.toString() ?? '',
    parent_id: null,
  })
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'بيانات غلط' }
  }

  const { data: updatedComment, error } = await supabase
    .from('business_comments')
    .update({ content: parsed.data.content })
    .eq('id', commentId)
    .eq('user_id', user.id)
    .eq('status', 'approved')
    .gt('created_at', new Date(Date.now() - 15 * 60 * 1000).toISOString())
    .select('id')
    .maybeSingle()

  if (error) {
    console.error('[comment] edit update failed:', error.message)
    return { ok: false, error: 'تعذر تعديل التعليق. حاول مرة أخرى.' }
  }
  if (!updatedComment) return { ok: false, error: 'انتهت مهلة التعديل أو لم يعد التعليق متاحًا.' }

  revalidatePath(`/businesses/${slug}`)
  return { ok: true }
}

// ─── متابعة/إلغاء متابعة الـ thread ───
export async function toggleFollowThread(
  commentId: string,
  slug: string,
): Promise<{ ok: true; following: boolean } | { ok: false; error: string }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user || user.is_anonymous) return { ok: false, error: 'لازم تسجل أو تدخل بحساب مسجل الأول' }

  const rootId = await getRootCommentId(commentId)
  if (!rootId) return { ok: false, error: 'التعليق مش موجود' }
  if (!(await isPublicNonFixtureComment(rootId, slug))) {
    return { ok: false, error: 'النقاش غير متاح' }
  }

  // فحص إنه متابع حالياً
  const { data: existing, error: followLookupError } = await supabase
    .from('comment_thread_follows')
    .select('id')
    .eq('user_id', user.id)
    .eq('root_comment_id', rootId)
    .maybeSingle()

  if (followLookupError) {
    console.error('[comment-follow] lookup failed:', followLookupError.message)
    return { ok: false, error: 'تعذر التحقق من متابعة النقاش. حاول مرة أخرى.' }
  }

  if (existing) {
    const { error } = await supabase
      .from('comment_thread_follows')
      .delete()
      .eq('user_id', user.id)
      .eq('root_comment_id', rootId)

    if (error) {
      console.error('[comment-follow] delete failed:', error.message)
      return { ok: false, error: 'تعذر إلغاء متابعة النقاش. حاول مرة أخرى.' }
    }

    revalidatePath(`/businesses/${slug}`)
    return { ok: true, following: false }
  }

  const { data: comment, error: commentError } = await supabase
    .from('business_comments')
    .select('business_id')
    .eq('id', rootId)
    .eq('status', 'approved')
    .maybeSingle()

  if (commentError) {
    console.error('[comment-follow] comment lookup failed:', commentError.message)
    return { ok: false, error: 'تعذر التحقق من النقاش. حاول مرة أخرى.' }
  }
  if (!comment) return { ok: false, error: 'التعليق مش موجود' }

  const standing = await checkCanInteract(user.id)
  if (!standing.can) return { ok: false, error: getStandingErrorMessage(standing) }

  const { error } = await supabase.from('comment_thread_follows').insert({
    user_id: user.id,
    root_comment_id: rootId,
    business_id: (comment as { business_id: string }).business_id,
  })

  if (error && error.code !== '23505') {
    console.error('[comment-follow] insert failed:', error.message)
    return { ok: false, error: 'تعذر متابعة التعليق. حاول مرة أخرى.' }
  }

  revalidatePath(`/businesses/${slug}`)
  return { ok: true, following: true }
}
