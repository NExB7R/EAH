import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath, revalidateTag } from 'next/cache'
import { requireMerchantBusiness } from '@/lib/auth/merchant'
import { createServiceClient } from '@/lib/supabase/service'
import { deleteImage, uploadImage } from '@/lib/cloudinary'
import { strictLimiter, checkRateLimit, getClientIp } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// ═══════════════════════════════════════════════════════════
// EAH — Merchant Business Image Upload
// logo / cover only; ownership is verified with the user session.
// business_media is the canonical logo/cover source; cover_image_url
// is synchronized for cards and legacy consumers.
// ═══════════════════════════════════════════════════════════

const MAX_SIZE = 4 * 1024 * 1024
const MAX_REQUEST_SIZE = MAX_SIZE + 256 * 1024
const MAX_CANONICAL_MEDIA_BATCH = 1000
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']
const ALLOWED_CATEGORIES = ['logo', 'cover'] as const
type Category = (typeof ALLOWED_CATEGORIES)[number]

const PUBLISHED_PRIMARY_MEDIA_CONSTRAINT = 'business_media_one_published_primary_per_business'

function isPublishedPrimaryMediaConflict(error: { code?: string; message?: string; details?: string } | null | undefined): boolean {
  if (error?.code !== '23505') return false
  return (
    error.message?.includes(PUBLISHED_PRIMARY_MEDIA_CONSTRAINT) === true ||
    error.details?.includes(PUBLISHED_PRIMARY_MEDIA_CONSTRAINT) === true
  )
}

async function discardUnpersistedImage(url: string): Promise<void> {
  try {
    const result = await deleteImage(url)
    if (!result.ok) {
      console.error('[image-upload] failed to remove unpersisted Cloudinary image:', result.error)
    }
  } catch (error) {
    console.error(
      '[image-upload] unexpected cleanup failure:',
      error instanceof Error ? error.message : 'Unknown error',
    )
  }
}

async function confirmPersistedBusinessMedia(
  admin: ReturnType<typeof createServiceClient>,
  businessId: string,
  category: Category,
  storagePath: string,
): Promise<
  | { status: 'confirmed'; mediaId: string }
  | { status: 'not_found' }
  | { status: 'unknown' }
> {
  const { data, error } = await admin
    .from('business_media')
    .select('id')
    .eq('business_id', businessId)
    .eq('media_type', category)
    .eq('storage_path', storagePath)
    .maybeSingle()

  if (error) return { status: 'unknown' }
  if (!data) return { status: 'not_found' }
  return { status: 'confirmed', mediaId: data.id }
}

function jsonError(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status })
}

export async function POST(req: NextRequest) {
  const ctx = await requireMerchantBusiness()
  if (!ctx.ok) {
    const status = ctx.error.startsWith('تعذر') ? 503 : ctx.error.startsWith('لازم') ? 401 : 403
    return jsonError(ctx.error, status)
  }
  const { userId, biz: business } = ctx

  const ip = await getClientIp()
  const rateLimit = await checkRateLimit(strictLimiter, `merchant-image:${userId}:${ip}`, {
    failClosed: true,
  })
  if (!rateLimit.ok) {
    const unavailable = rateLimit.error.startsWith('تعذر')
    return NextResponse.json(
      { ok: false, error: rateLimit.error },
      {
        status: unavailable ? 503 : 429,
        headers: unavailable ? { 'Retry-After': '60' } : {},
      },
    )
  }

  const contentLength = Number(req.headers.get('content-length') ?? '0')
  if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_SIZE) {
    return jsonError('حجم الطلب أكبر من المسموح', 413)
  }

  let formData: FormData
  try {
    formData = await req.formData()
  } catch {
    return jsonError('بيانات الرفع غير صحيحة', 400)
  }

  const file = formData.get('file')
  const category = String(formData.get('category') ?? '')

  if (!(file instanceof File)) return jsonError('مفيش ملف', 400)
  if (!ALLOWED_CATEGORIES.includes(category as Category)) {
    return jsonError('نوع الصورة غلط', 400)
  }
  if (!ALLOWED_TYPES.includes(file.type)) return jsonError('الصيغة مش مدعومة', 400)
  if (file.size <= 0 || file.size > MAX_SIZE) {
    return jsonError('حجم الصورة بعد التحسين لازم يكون أكبر من صفر وأقل من 4MB', 400)
  }

  // Resolve server credentials before uploading so a missing service-role key
  // does not leave an orphaned Cloudinary asset.
  let admin: ReturnType<typeof createServiceClient>
  try {
    admin = createServiceClient()
  } catch {
    return jsonError('رفع الصور غير متاح مؤقتًا', 503)
  }

  const folder = `eah/businesses/${business.id}/${category}`
  const upload = await uploadImage(file, folder, MAX_SIZE)
  if (!upload.ok) return jsonError(upload.error, 502)

  // The regular user client cannot write business_media under the current RLS
  // policies. Use the service client only after the user and ownership checks above.
  const { data: currentMedia, count: currentMediaCount, error: lookupError } = await admin
    .from('business_media')
    .select('id, storage_path, created_at, sort_order, is_published', { count: 'exact' })
    .eq('business_id', business.id)
    .eq('media_type', category)
    .eq('is_published', true)
    // Keep the selected row consistent with the database trigger's canonical
    // published-image ordering so legacy card URLs follow the same source row.
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })
    .order('id', { ascending: true })
    .limit(MAX_CANONICAL_MEDIA_BATCH)

  if (lookupError) {
    await discardUnpersistedImage(upload.url)
    return jsonError('تعذر تجهيز سجل الصورة، ولم يتم حفظ الصورة في النشاط', 500)
  }

  // Do not update the canonical pointer or clean duplicates from a truncated/unknown result.
  if (currentMediaCount === null || !Array.isArray(currentMedia)) {
    await discardUnpersistedImage(upload.url)
    return jsonError('تعذر التأكد من اكتمال سجلات الصور الحالية', 503)
  }
  if (
    currentMediaCount !== currentMedia.length ||
    currentMediaCount > MAX_CANONICAL_MEDIA_BATCH
  ) {
    await discardUnpersistedImage(upload.url)
    return jsonError('سجلات الصور الحالية تتجاوز حد المعالجة الآمن؛ لم يتم تغيير الصورة', 409)
  }

  let mediaId: string
  let duplicateCleanupPending = false
  const existing = currentMedia?.[0]

  if (existing) {
    const { data: updatedMedia, error: updateMediaError } = await admin
      .from('business_media')
      .update({
        storage_path: upload.url,
        is_published: true,
        sort_order: 0,
      })
      .eq('id', existing.id)
      .eq('business_id', business.id)
      .eq('media_type', category)
      .eq('storage_path', existing.storage_path)
      .eq('is_published', true)
      .select('id')
      .maybeSingle()

    if (updateMediaError || !updatedMedia) {
      const confirmation = await confirmPersistedBusinessMedia(
        admin,
        business.id,
        category as Category,
        upload.url,
      )

      if (confirmation.status === 'unknown') {
        console.error('[image-upload] unable to confirm persisted business media reference')
        return jsonError('تعذر تأكيد حفظ الصورة. حدّث الصفحة قبل إعادة المحاولة.', 503)
      }
      if (confirmation.status === 'not_found') {
        await discardUnpersistedImage(upload.url)
        return jsonError(
          'الصورة اتغيرت أثناء الرفع. حدّث الصفحة وحاول مرة تانية.',
          isPublishedPrimaryMediaConflict(updateMediaError) ? 409 : updateMediaError ? 500 : 409,
        )
      }
      mediaId = confirmation.mediaId
    } else {
      mediaId = updatedMedia.id
    }

    const duplicateIds = (currentMedia ?? []).slice(1).map((item) => item.id)
    if (duplicateIds.length > 0) {
      const { error: cleanupError } = await admin
        .from('business_media')
        .delete()
        .in('id', duplicateIds)
      if (cleanupError) {
        // The canonical row already points to this uploaded object. Never
        // delete it just because secondary duplicate-row cleanup failed.
        console.error('[image-upload] duplicate media cleanup failed after successful upload')
        duplicateCleanupPending = true
      }
    }
  } else {
    const { data: inserted, error: insertError } = await admin
      .from('business_media')
      .insert({
        business_id: business.id,
        media_type: category,
        storage_path: upload.url,
        is_published: true,
        sort_order: 0,
      })
      .select('id')
      .maybeSingle()

    if (insertError || !inserted) {
      const confirmation = await confirmPersistedBusinessMedia(
        admin,
        business.id,
        category as Category,
        upload.url,
      )

      if (confirmation.status === 'unknown') {
        console.error('[image-upload] unable to confirm persisted business media reference')
        return jsonError('تعذر تأكيد حفظ الصورة. حدّث الصفحة قبل إعادة المحاولة.', 503)
      }
      if (confirmation.status === 'not_found') {
        await discardUnpersistedImage(upload.url)
        return jsonError(
          isPublishedPrimaryMediaConflict(insertError)
            ? 'الصورة اتغيرت أثناء الرفع. حدّث الصفحة وحاول مرة تانية.'
            : 'تعذر حفظ الصورة في النشاط، وتم التراجع عن ملف الرفع',
          isPublishedPrimaryMediaConflict(insertError) ? 409 : 500,
        )
      }
      mediaId = confirmation.mediaId
    } else {
      mediaId = inserted.id
    }
  }

  // The business_media AFTER trigger updates the legacy cover column atomically.
  // Refresh public cards and the business page after the canonical media row is saved.
  revalidatePath('/merchant/business')
  revalidatePath(`/businesses/${business.slug}`)
  revalidatePath('/explore')
  revalidateTag('businesses', 'default')

  return NextResponse.json({ ok: true, url: upload.url, mediaId, category, duplicateCleanupPending })
}
