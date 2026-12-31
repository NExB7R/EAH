import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth/admin'
import { checkRateLimit, getClientIp, strictLimiter } from '@/lib/rate-limit'
import { runHealthChecks } from '@/lib/data/health-checks'
import { getRecentHealthCheckRuns } from '@/lib/data/health-check-history'

export const dynamic = 'force-dynamic'
export const maxDuration = 30

const responseHeaders = { 'Cache-Control': 'private, no-store, max-age=0' }

export async function POST(request: Request) {
  const access = await requireAdmin()
  if (!access.ok) {
    return NextResponse.json(
      { ok: false, error: 'غير مصرح' },
      { status: 403, headers: responseHeaders },
    )
  }

  if (request.headers.get('sec-fetch-site') === 'cross-site') {
    return NextResponse.json(
      { ok: false, error: 'طلب غير مسموح' },
      { status: 403, headers: responseHeaders },
    )
  }

  const ip = await getClientIp()
  const [userLimit, ipLimit] = await Promise.all([
    checkRateLimit(strictLimiter, `admin-health-check:user:${access.userId}`, { failClosed: true }),
    checkRateLimit(strictLimiter, `admin-health-check:ip:${ip}`, { failClosed: true }),
  ])
  const denied = [userLimit, ipLimit].find((item) => !item.ok)
  if (denied && !denied.ok) {
    const unavailable = denied.error.startsWith('تعذر')
    return NextResponse.json(
      {
        ok: false,
        error: unavailable
          ? 'خدمة التحقق الأمني غير متاحة. لم نشغّل الفحص.'
          : 'تم تشغيل عدد كبير من الفحوص مؤخرًا. حاول بعد قليل.',
      },
      {
        status: unavailable ? 503 : 429,
        headers: { ...responseHeaders, 'Retry-After': String(denied.retryAfter) },
      },
    )
  }

  try {
    const result = await runHealthChecks()
    const history = await getRecentHealthCheckRuns(8)
    return NextResponse.json(
      {
        ...result,
        recentRuns: history.items,
        historyAvailable: history.available,
        latestScheduledAt: history.latestScheduledAt,
        scheduledFreshness: history.scheduledFreshness,
      },
      { headers: responseHeaders },
    )
  } catch {
    return NextResponse.json(
      { ok: false, error: 'تعذر تشغيل الفحوصات حاليًا' },
      { status: 503, headers: responseHeaders },
    )
  }
}
