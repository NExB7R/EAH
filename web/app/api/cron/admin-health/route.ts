import { NextResponse } from 'next/server'
import { verifyCron } from '@/lib/auth/cron'
import { runScheduledHealthChecks } from '@/lib/data/health-checks'
import { createServiceClient } from '@/lib/supabase/service'
import { createNotification } from '@/lib/notifications/server'
import { buildAdminHealthAlert } from '@/lib/notifications/admin-health-alerts'
import { captureException } from '@/lib/logging/errors'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 30

const responseHeaders = { 'Cache-Control': 'private, no-store, max-age=0' }

export async function GET(request: Request) {
  const denied = verifyCron(request)
  if (denied) return denied

  try {
    const health = await runScheduledHealthChecks()
    if (!health.historySaved) {
      throw new Error('Scheduled health run could not be persisted')
    }
    const issues = health.checks.filter((check) => check.status !== 'ok')

    if (issues.length === 0) {
      return NextResponse.json(
        { ok: true, checks: health.totalChecks, alertsCreated: 0 },
        { headers: responseHeaders },
      )
    }

    const service = createServiceClient()
    const { data: admins, error: adminError } = await service
      .from('user_roles')
      .select('user_id')
      .eq('role', 'super_admin')
      .limit(5)

    if (adminError || !admins?.length) {
      throw new Error('Admin recipients could not be resolved for scheduled health alerts')
    }

    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    let alertsCreated = 0

    for (const check of issues) {
      const alert = buildAdminHealthAlert(check.id, check.status)
      if (!alert) continue

      for (const admin of admins) {
        const { data: recent, error: lookupError } = await service
          .from('notifications')
          .select('id')
          .eq('user_id', admin.user_id)
          .eq('notification_type', 'admin')
          .eq('title', alert.title)
          .gte('created_at', cutoff)
          .limit(1)
          .maybeSingle()

        // Fail closed: if deduplication cannot be verified, do not send a duplicate.
        if (lookupError || recent) continue

        const created = await createNotification({
          userId: admin.user_id,
          type: 'admin',
          title: alert.title,
          body: alert.body,
          deepLink: '/admin/health',
          push: false,
        })
        if (created.ok) alertsCreated += 1
      }
    }

    return NextResponse.json(
      { ok: true, checks: health.totalChecks, issues: issues.length, alertsCreated },
      { headers: responseHeaders },
    )
  } catch (error) {
    await captureException(error, {
      severity: 'high',
      source: 'cron',
      path: '/api/cron/admin-health',
    })
    return NextResponse.json(
      { ok: false, error: 'تعذر إكمال فحص صحة النظام الدوري' },
      { status: 503, headers: responseHeaders },
    )
  }
}
