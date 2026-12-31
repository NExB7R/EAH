import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireAdmin } from '@/lib/auth/admin'
import { createServiceClient } from '@/lib/supabase/service'
import { strictLimiter, checkRateLimit, getClientIp } from '@/lib/rate-limit'
import { hasPromptInjection } from '@/lib/ai/prompt-guard'
import { chatCompletion } from '@/lib/ai/providers'
import { buildAdminAdvisorMessages, buildAdminAdvisorSnapshot, sanitizeAdminIncident } from '@/lib/ai/admin-diagnostics'
import { runHealthChecks } from '@/lib/data/health-checks'
import { getHealthSummary } from '@/lib/data/health'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const requestSchema = z.object({
  question: z.string().trim().max(400).optional(),
  errorId: z.string().uuid().optional(),
}).strict()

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
  if (Number.isFinite(contentLength) && contentLength > 4096) {
    return NextResponse.json({ ok: false, error: 'حجم الطلب أكبر من المسموح' }, { status: 413, headers: responseHeaders })
  }

  const ip = await getClientIp()
  const [userLimit, ipLimit] = await Promise.all([
    checkRateLimit(strictLimiter, `admin-advisor:user:${access.userId}`, { failClosed: true }),
    checkRateLimit(strictLimiter, `admin-advisor:ip:${ip}`, { failClosed: true }),
  ])
  const denied = [userLimit, ipLimit].find((result) => !result.ok)
  if (denied && !denied.ok) {
    const unavailable = denied.error.startsWith('تعذر')
    return NextResponse.json(
      { ok: false, error: unavailable ? 'خدمة التحقق الأمني غير متاحة مؤقتًا' : 'استخدم المساعد بعد قليل' },
      { status: unavailable ? 503 : 429, headers: responseHeaders },
    )
  }

  const raw = await request.json().catch(() => null)
  const parsed = requestSchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'السؤال غير صحيح' }, { status: 400, headers: responseHeaders })
  }

  const question = parsed.data.question || 'حلّل حالة المنصة وحدد أهم ما يحتاج انتباهي.'
  if (hasPromptInjection(question)) {
    return NextResponse.json({ ok: false, error: 'لا يمكن تنفيذ طلب يغيّر تعليمات المساعد أو صلاحياته' }, { status: 400, headers: responseHeaders })
  }

  try {
    const [health, summary] = await Promise.all([runHealthChecks('assistant'), getHealthSummary()])
    const snapshot = buildAdminAdvisorSnapshot(health, summary)
    let incident
    if (parsed.data.errorId) {
      const service = createServiceClient()
      const { data, error } = await service
        .from('system_errors')
        .select('severity, source, message, created_at, resolved_at')
        .eq('id', parsed.data.errorId)
        .maybeSingle()
      if (error) {
        return NextResponse.json(
          { ok: false, error: 'تعذر قراءة الحادثة المطلوبة' },
          { status: 503, headers: responseHeaders },
        )
      }
      if (!data) {
        return NextResponse.json(
          { ok: false, error: 'الحادثة غير موجودة أو لم تعد متاحة' },
          { status: 404, headers: responseHeaders },
        )
      }
      incident = sanitizeAdminIncident({
        severity: data.severity,
        source: data.source,
        message: data.message,
        createdAt: data.created_at,
        resolved: data.resolved_at !== null,
      })
    }
    const result = await chatCompletion(buildAdminAdvisorMessages(snapshot, question, incident))
    const reply = result.choices[0]?.message.content?.trim()
    if (!reply) {
      return NextResponse.json({ ok: false, error: 'لم يصل تحليل صالح من المساعد' }, { status: 502, headers: responseHeaders })
    }

    return NextResponse.json({
      ok: true,
      reply: reply.slice(0, 5000),
      checkedAt: snapshot.checkedAt,
      summary: { ...snapshot.checks, ...snapshot.errors },
    }, { headers: responseHeaders })
  } catch {
    console.error('[admin-advisor] diagnostic analysis failed')
    return NextResponse.json(
      { ok: false, error: 'تعذر تحليل حالة المنصة حاليًا. راجع صحة النظام وحاول لاحقًا.' },
      { status: 503, headers: responseHeaders },
    )
  }
}
