import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { isValidOrderAttachmentUrl } from '@/lib/order-attachment-security'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024
const IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/avif'])
const VOICE_MIMES = new Set(['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/mpeg', 'audio/m4a'])

function unavailable() {
  return NextResponse.json(
    { error: 'المرفق غير متاح' },
    {
      status: 404,
      headers: {
        'Cache-Control': 'private, no-store, max-age=0',
        'X-Content-Type-Options': 'nosniff',
        'Cross-Origin-Resource-Policy': 'same-origin',
      },
    },
  )
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ orderId: string; index: string }> },
) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user || user.is_anonymous) return unavailable()

  const { orderId, index: rawIndex } = await context.params
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(orderId) ||
    !/^[0-4]$/.test(rawIndex)
  ) return unavailable()

  const { data: order, error } = await supabase
    .from('order_requests')
    .select('attachments')
    .eq('id', orderId)
    .maybeSingle()

  // The session-bound client applies order_requests RLS to this lookup.
  if (error || !order || !Array.isArray(order.attachments)) return unavailable()

  const candidate = order.attachments[Number(rawIndex)]
  if (!candidate || typeof candidate !== 'object') return unavailable()
  const item = candidate as {
    type?: unknown
    url?: unknown
    size?: unknown
    mime?: unknown
    duration_sec?: unknown
  }

  if (
    (item.type !== 'image' && item.type !== 'voice') ||
    typeof item.url !== 'string' ||
    typeof item.size !== 'number' ||
    !Number.isSafeInteger(item.size) ||
    item.size <= 0 ||
    item.size > MAX_ATTACHMENT_BYTES ||
    typeof item.mime !== 'string'
  ) return unavailable()

  const allowedMimes = item.type === 'image' ? IMAGE_MIMES : VOICE_MIMES
  if (
    !allowedMimes.has(item.mime) ||
    (item.type === 'voice' &&
      (typeof item.duration_sec !== 'number' ||
        !Number.isFinite(item.duration_sec) ||
        item.duration_sec <= 0 ||
        item.duration_sec > 60)) ||
    !isValidOrderAttachmentUrl(item.url, item.type)
  ) return unavailable()

  const range = request.headers.get('range')
  if (range && !/^bytes=\d*-\d*$/.test(range)) return unavailable()

  let upstream: Response
  try {
    upstream = await fetch(item.url, {
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(20_000),
      ...(range ? { headers: { Range: range } } : {}),
    })
  } catch {
    return NextResponse.json(
      { error: 'تعذر تحميل المرفق الآن' },
      { status: 502, headers: { 'Cache-Control': 'private, no-store' } },
    )
  }

  if ((upstream.status !== 200 && upstream.status !== 206) || !upstream.body) {
    return NextResponse.json(
      { error: 'تعذر تحميل المرفق الآن' },
      { status: 502, headers: { 'Cache-Control': 'private, no-store' } },
    )
  }

  const upstreamLength = Number(upstream.headers.get('content-length') ?? '0')
  if (Number.isFinite(upstreamLength) && upstreamLength > MAX_ATTACHMENT_BYTES) return unavailable()

  const headers = new Headers({
    'Content-Type': item.mime,
    'Content-Disposition': 'inline',
    'Cache-Control': 'private, no-store, max-age=0, must-revalidate',
    'X-Content-Type-Options': 'nosniff',
    'Cross-Origin-Resource-Policy': 'same-origin',
    Vary: 'Cookie',
  })
  const contentLength = upstream.headers.get('content-length')
  const contentRange = upstream.headers.get('content-range')
  const acceptedRanges = upstream.headers.get('accept-ranges')
  if (contentLength) headers.set('Content-Length', contentLength)
  if (contentRange) headers.set('Content-Range', contentRange)
  if (acceptedRanges) headers.set('Accept-Ranges', acceptedRanges)

  return new Response(upstream.body, { status: upstream.status, headers })
}
