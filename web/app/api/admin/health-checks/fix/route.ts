import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireAdmin } from '@/lib/auth/admin'
import { fixHealthIssue } from '@/lib/data/health-fixes'
import { runHealthChecks } from '@/lib/data/health-checks'
import { canOfferHealthRepair } from '@/lib/data/health-check-utils'
import { strictLimiter, checkRateLimit, getClientIp } from '@/lib/rate-limit'
import { logError } from '@/lib/logging/errors'

export const dynamic = 'force-dynamic'

const FIXABLE = ['published-without-branch', 'orphan-branches', 'stale-orders'] as const
const requestSchema = z.object({ checkId: z.enum(FIXABLE), confirmation: z.literal(true) }).strict()
const responseHeaders = { 'Cache-Control': 'private, no-store, max-age=0' }

export async function POST(request: Request) {
  const access = await requireAdmin()
  if (!access.ok) {
    return NextResponse.json({ ok: false, error: 'غير مصرح' }, { status: 403, headers: responseHeaders })
  }

  if (request.headers.get('sec-fetch-site') === 'cross-site') {
    return NextResponse.json({ ok: false, error: 'طلب غير مسموح' }, { status: 403, headers: responseHeaders })
  }

  const contentLength = Number(request.headers.get('content-length') ?? '0')
  if (Number.isFinite(contentLength) && contentLength > 1024) {
    return NextResponse.json({ ok: false, error: 'حجم الطلب أكبر من المسموح' }, { status: 413, headers: responseHeaders })
  }

  const ip = await getClientIp()
  const [userLimit, ipLimit] = await Promise.all([
    checkRateLimit(strictLimiter, `admin-health-fix:user:${access.userId}`, { failClosed: true }),
    checkRateLimit(strictLimiter, `admin-health-fix:ip:${ip}`, { failClosed: true }),
  ])
  const denied = [userLimit, ipLimit].find((item) => !item.ok)
  if (denied && !denied.ok) {
    const unavailable = denied.error.startsWith('تعذر')
    return NextResponse.json(
      { ok: false, error: unavailable ? 'خدمة التحقق الأمني غير متاحة' : 'محاولات كثيرة. حاول لاحقًا.' },
      { status: unavailable ? 503 : 429, headers: responseHeaders },
    )
  }

  const body = await request.json().catch(() => null)
  const parsed = requestSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'نوع الإصلاح غير صالح' }, { status: 400, headers: responseHeaders })
  }

  try {
    // Re-check on the server immediately before any mutation; a stale client result is not authorization.
    const diagnostics = await runHealthChecks()
    const confirmedCheck = diagnostics.checks.find((check) => check.id === parsed.data.checkId)
    if (!confirmedCheck || !canOfferHealthRepair(confirmedCheck)) {
      return NextResponse.json(
        { ok: false, error: 'لم تعد المشكلة مؤكدة أو تعذر التحقق منها. أعد الفحص قبل أي إجراء.' },
        { status: 409, headers: responseHeaders },
      )
    }

    const result = await fixHealthIssue(parsed.data.checkId)
    if (!result.ok) {
      await logError({
        severity: 'high',
        source: 'api',
        message: 'An admin health repair action failed',
        path: '/api/admin/health-checks/fix',
        metadata: { checkId: parsed.data.checkId },
      })
      return NextResponse.json(
        { ok: false, error: 'تعذر إتمام الإصلاح. أعد الفحص وراجع صحة النظام.' },
        { status: 500, headers: responseHeaders },
      )
    }
    return NextResponse.json(result, { headers: responseHeaders })
  } catch {
    console.error('[admin-health-fix] action failed')
    return NextResponse.json(
      { ok: false, error: 'تعذر تنفيذ الإصلاح حاليًا. راجع صحة النظام.' },
      { status: 500, headers: responseHeaders },
    )
  }
}
