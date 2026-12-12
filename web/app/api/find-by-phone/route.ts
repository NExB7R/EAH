import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { phoneSearchResultSchema } from '@/lib/types/phone-search'
import { strictLimiter, checkRateLimit, getClientIp } from '@/lib/rate-limit'
import { isEgyptianMobileNumber } from '@/lib/phone-validation'

// ═══════════════════════════════════════════════════════════
// EAH — Privacy-aware phone search
// The only permitted lookup is the session-bound server RPC.
// Never call the legacy find_by_phone RPC from a public endpoint.
// ═══════════════════════════════════════════════════════════

const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
const responseHeaders = { 'Cache-Control': 'private, no-store, max-age=0' }

type TurnstileResult = { ok: true } | { ok: false; unavailable: boolean }

async function verifyTurnstile(token: string): Promise<TurnstileResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY

  // Local development may omit credentials. Production must always use a real secret.
  if (process.env.NODE_ENV !== 'production' && (!secret || secret.startsWith('1x000'))) {
    return { ok: true }
  }
  if (!secret || secret.startsWith('1x000')) {
    return { ok: false, unavailable: true }
  }

  try {
    const response = await fetch(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret, response: token }),
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    })

    if (!response.ok) return { ok: false, unavailable: true }
    const result = (await response.json()) as { success?: boolean }
    return result.success === true ? { ok: true } : { ok: false, unavailable: false }
  } catch {
    return { ok: false, unavailable: true }
  }
}

function privateJson(body: unknown, init: ResponseInit = {}) {
  const headers = new Headers(init.headers)
  headers.set('Cache-Control', responseHeaders['Cache-Control'])
  return NextResponse.json(body, { ...init, headers })
}

export async function POST(request: NextRequest) {
  const ip = await getClientIp()
  const rateLimit = await checkRateLimit(strictLimiter, `find:${ip}`, { failClosed: true })
  if (!rateLimit.ok) {
    const unavailable = rateLimit.error.startsWith('تعذر')
    return privateJson(
      { error: rateLimit.error },
      {
        status: unavailable ? 503 : 429,
        headers: unavailable ? { 'Retry-After': '60' } : {},
      },
    )
  }

  const contentLength = Number(request.headers.get('content-length') ?? '0')
  if (Number.isFinite(contentLength) && contentLength > 8192) {
    return privateJson({ error: 'حجم الطلب أكبر من المسموح' }, { status: 413 })
  }

  const body: unknown = await request.json().catch(() => null)
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return privateJson({ error: 'بيانات الطلب غير صحيحة' }, { status: 400 })
  }

  const payload = body as Record<string, unknown>
  const phone = typeof payload.phone === 'string' ? payload.phone.trim() : ''
  const turnstileToken =
    typeof payload.turnstileToken === 'string' ? payload.turnstileToken.trim() : ''

  if (!phone) {
    return privateJson({ error: 'الرقم فاضي' }, { status: 400 })
  }

  if (!isEgyptianMobileNumber(phone)) {
    return privateJson(
      { error: 'الرقم مش صح — لازم يبدأ بـ 010/011/012/015', status: 'invalid' },
      { status: 400 },
    )
  }

  if (!turnstileToken) {
    return privateJson({ error: 'أكمل التحقق الأمني من فضلك' }, { status: 400 })
  }

  const captcha = await verifyTurnstile(turnstileToken)
  if (!captcha.ok) {
    return privateJson(
      {
        error: captcha.unavailable
          ? 'البحث غير متاح مؤقتًا — جرب كمان شوية'
          : 'التحقق الأمني فشل — أعد المحاولة',
      },
      { status: captcha.unavailable ? 503 : 400 },
    )
  }

  // Turnstile limits automation; it is not authorization. A verified, registered
  // Supabase user is required before the privileged, privacy-aware lookup is called.
  let sessionClient: Awaited<ReturnType<typeof createClient>>
  try {
    sessionClient = await createClient()
  } catch {
    return privateJson({ error: 'تعذر التحقق من تسجيل الدخول' }, { status: 503 })
  }

  let authResult: Awaited<ReturnType<typeof sessionClient.auth.getUser>>
  try {
    authResult = await sessionClient.auth.getUser()
  } catch {
    return privateJson({ error: 'تعذر التحقق من تسجيل الدخول' }, { status: 503 })
  }

  if (authResult.error) {
    console.error('[find-by-phone] authentication lookup failed:', authResult.error.message)
    return privateJson({ error: 'تعذر التحقق من تسجيل الدخول' }, { status: 503 })
  }

  const user = authResult.data.user
  if (!user || user.is_anonymous) {
    return privateJson(
      { error: 'يجب تسجيل الدخول بحساب مسجل للبحث برقم الهاتف', code: 'AUTH_REQUIRED' },
      { status: 401 },
    )
  }

  let serviceClient: ReturnType<typeof createServiceClient>
  try {
    serviceClient = createServiceClient()
  } catch {
    return privateJson({ error: 'البحث غير متاح مؤقتًا' }, { status: 503 })
  }

  // This RPC validates the verified searcher ID, applies per-user limits,
  // and enforces the target user's phone lookup / name / avatar privacy settings.
  const { data, error } = await serviceClient.rpc('search_customer_by_phone', {
    p_phone: phone,
    p_searcher_id: user.id,
  })

  if (error) {
    console.error('[find-by-phone] privacy-aware lookup failed:', error.message)
    return privateJson({ error: 'البحث غير متاح مؤقتًا' }, { status: 503 })
  }

  const parsed = phoneSearchResultSchema.safeParse(data)
  if (!parsed.success) {
    console.error('[find-by-phone] lookup returned an invalid response shape')
    return privateJson({ error: 'استجابة البحث غير صالحة' }, { status: 503 })
  }

  const result = parsed.data
  if (!result.ok) {
    if (result.error === 'unauthenticated') {
      return privateJson({ error: 'يجب تسجيل الدخول بحساب مسجل للبحث برقم الهاتف' }, { status: 401 })
    }
    if (result.error === 'rate_limit_hour' || result.error === 'rate_limit_day') {
      const retryAfter = result.error === 'rate_limit_hour' ? 3600 : 86400
      return privateJson(
        { error: 'وصلت للحد المسموح من عمليات البحث. حاول لاحقًا.' },
        { status: 429, headers: { 'Retry-After': String(retryAfter) } },
      )
    }
    return privateJson({ error: 'البحث غير متاح مؤقتًا' }, { status: 503 })
  }

  if (!result.found) {
    return privateJson({ found: false, message: 'الرقم مش مسجل في EAH' })
  }

  // A missing privacy mode is treated as the most restrictive mode.
  const privacyMode = result.privacy_mode ?? 'anonymous'
  const business = result.business ?? null
  const displayName =
    privacyMode === 'full' && result.display_name?.trim()
      ? result.display_name.trim()
      : 'مستخدم على EAH'

  const privacyNote =
    privacyMode === 'anonymous'
      ? 'صاحب الرقم اختار إخفاء هويته من البحث، لذلك لا نعرض بيانات شخصية.'
      : privacyMode === 'trust_only'
        ? 'صاحب الرقم اختار إظهار بيانات النشاط العام فقط، دون بيانات الملف الشخصي.'
        : 'البيانات الشخصية المعروضة محدودة بإعدادات الخصوصية التي اختارها صاحب الحساب.'

  // Explicit allowlist: no profile UUID, phone, role, bio, trust score, tier,
  // premium flag, interaction counts, or database-only fields leave this route.
  return privateJson({
    found: true,
    user: {
      display_name: displayName,
      avatar_url: privacyMode === 'full' ? result.avatar_url ?? null : null,
      is_business: Boolean(business),
      business_slug: business?.slug ?? null,
      business_name: business?.name ?? null,
      privacy_mode: privacyMode,
      privacy_note: privacyNote,
    },
  })
}
