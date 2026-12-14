import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { deleteAuthenticatedOrderAsset, uploadImage, uploadOrderVoice } from '@/lib/cloudinary'
import { createOrderAttachmentProof } from '@/lib/order-attachment-security'
import { strictLimiter, checkRateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_SIZE = 5 * 1024 * 1024
const MAX_BODY_SIZE = MAX_SIZE + 256 * 1024
const ALLOWED_IMAGE = ['image/jpeg', 'image/png', 'image/webp', 'image/heic']
const ALLOWED_AUDIO = ['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/mpeg', 'audio/m4a']

function errorResponse(error: string, status: number, retryAfter?: number) {
  return NextResponse.json(
    { ok: false, error },
    retryAfter ? { status, headers: { 'Retry-After': String(retryAfter) } } : { status },
  )
}

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user || user.is_anonymous) return errorResponse('لازم تسجل دخول', 401)

  const contentLength = Number(req.headers.get('content-length') ?? '0')
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_SIZE) {
    return errorResponse('حجم الطلب أكبر من المسموح', 413)
  }

  const rl = await checkRateLimit(strictLimiter, `order-upload:${user.id}`, {
    failClosed: true,
  })
  if (!rl.ok) {
    const unavailable = rl.error.startsWith('تعذر')
    return errorResponse(rl.error, unavailable ? 503 : 429, unavailable ? 60 : undefined)
  }

  let formData: FormData
  try {
    formData = await req.formData()
  } catch {
    return errorResponse('بيانات الملف غير صحيحة', 400)
  }

  const file = formData.get('file')
  const kind = formData.get('kind')
  if (!(file instanceof File)) return errorResponse('ملف مفقود', 400)
  if (kind !== 'image' && kind !== 'voice') {
    return errorResponse('نوع المرفق غير مدعوم', 415)
  }
  if (file.size <= 0 || file.size > MAX_SIZE) {
    return errorResponse('حجم الملف يجب أن يكون أكبر من صفر وأقل من 5MB', 413)
  }

  const mime = file.type
  if (kind === 'image') {
    if (!ALLOWED_IMAGE.includes(mime)) return errorResponse('صيغة الصورة غير مدعومة', 415)
    const uploaded = await uploadImage(file, 'eah/orders', MAX_SIZE, 'authenticated')
    if (!uploaded.ok) return errorResponse(uploaded.error, 415)

    try {
      const proof = createOrderAttachmentProof({
        userId: user.id,
        url: uploaded.url,
        size: file.size,
        mime: uploaded.mimeType,
        kind: 'image',
      })
      return NextResponse.json({
        ok: true,
        url: uploaded.url,
        size: file.size,
        mime: uploaded.mimeType,
        kind,
        proof,
      })
    } catch {
      const removed = await deleteAuthenticatedOrderAsset(uploaded.url, 'image')
      if (!removed) {
        console.error('[order-upload] image cleanup failed after proof issuance error')
      }
      return errorResponse('تعذر اعتماد المرفق؛ أعد المحاولة', 503)
    }
  }

  if (!ALLOWED_AUDIO.includes(mime)) return errorResponse('صيغة الصوت غير مدعومة', 415)
  const uploaded = await uploadOrderVoice(file, 'eah/orders', MAX_SIZE, 60)
  if (!uploaded.ok) return errorResponse(uploaded.error, 415)

  try {
    const proof = createOrderAttachmentProof({
      userId: user.id,
      url: uploaded.url,
      size: file.size,
      mime: uploaded.mimeType,
      kind: 'voice',
      durationSec: uploaded.durationSeconds,
    })
    return NextResponse.json({
      ok: true,
      url: uploaded.url,
      size: file.size,
      mime: uploaded.mimeType,
      kind,
      duration_sec: uploaded.durationSeconds,
      proof,
    })
  } catch {
    const removed = await deleteAuthenticatedOrderAsset(uploaded.url, 'voice')
    if (!removed) {
      console.error('[order-upload] voice cleanup failed after proof issuance error')
    }
    return errorResponse('تعذر اعتماد المرفق؛ أعد المحاولة', 503)
  }
}
