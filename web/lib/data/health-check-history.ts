import 'server-only'

import { requireAdmin } from '@/lib/auth/admin'
import { createServiceClient } from '@/lib/supabase/service'
import type { CheckStatus, HealthChecksResult } from './health-checks'

export type HealthCheckRunSummary = {
  id: string
  source: 'manual' | 'scheduled' | 'assistant'
  status: 'ok' | 'warning' | 'error'
  started_at: string
  completed_at: string
  duration_ms: number
  code_revision: string | null
  total_checks: number
  ok_count: number
  warning_count: number
  error_count: number
}

export type ScheduledHealthFreshness = 'fresh' | 'stale' | 'never' | 'unavailable'

export type HealthCheckHistoryResult =
  | {
      available: true
      items: HealthCheckRunSummary[]
      latestScheduledAt: string | null
      scheduledFreshness: ScheduledHealthFreshness
    }
  | {
      available: false
      items: []
      latestScheduledAt: null
      scheduledFreshness: 'unavailable'
    }

export const SCHEDULED_HEALTH_STALE_AFTER_MS = 26 * 60 * 60 * 1000

export function getScheduledHealthFreshness(
  latestScheduledAt: string | null,
  now = Date.now(),
): ScheduledHealthFreshness {
  if (!latestScheduledAt) return 'never'
  const timestamp = Date.parse(latestScheduledAt)
  if (!Number.isFinite(timestamp)) return 'unavailable'
  const ageMs = now - timestamp
  if (ageMs < -5 * 60 * 1000) return 'unavailable'
  return ageMs > SCHEDULED_HEALTH_STALE_AFTER_MS ? 'stale' : 'fresh'
}

export type HealthCheckRunInput = {
  source: 'manual' | 'scheduled' | 'assistant'
  startedAt: string
  completedAt: string
  durationMs: number
  result: Pick<HealthChecksResult, 'totalChecks' | 'okCount' | 'warnCount' | 'errCount' | 'checks'>
}

export function buildHealthCheckRunRecord(input: HealthCheckRunInput) {
  const okCount = Math.max(0, Math.trunc(input.result.okCount))
  const warningCount = Math.max(0, Math.trunc(input.result.warnCount))
  const errorCount = Math.max(0, Math.trunc(input.result.errCount))
  const totalChecks = okCount + warningCount + errorCount
  const status = errorCount > 0 ? 'error' : warningCount > 0 ? 'warning' : 'ok'
  const checkResults = input.result.checks
    .slice(0, 50)
    .map((check) => ({
      id: /^[a-z0-9-]{1,80}$/.test(check.id) ? check.id : 'unknown',
      status: (['ok', 'warning', 'error'] as CheckStatus[]).includes(check.status)
        ? check.status
        : 'warning',
    }))

  return {
    source: input.source,
    status,
    started_at: input.startedAt,
    completed_at: input.completedAt,
    duration_ms: Math.max(0, Math.min(600000, Math.trunc(input.durationMs))),
    code_revision: (() => {
      const revision = process.env.VERCEL_GIT_COMMIT_SHA ?? process.env.GITHUB_SHA ?? ''
      return /^[0-9a-f]{7,40}$/i.test(revision) ? revision.toLowerCase() : null
    })(),
    total_checks: totalChecks,
    ok_count: okCount,
    warning_count: warningCount,
    error_count: errorCount,
    check_results: checkResults,
  }
}

export async function persistHealthCheckRun(input: HealthCheckRunInput): Promise<{
  saved: boolean
  id: string | null
}> {
  try {
    const service = createServiceClient()
    const { data, error } = await service
      .from('system_health_runs')
      .insert(buildHealthCheckRunRecord(input))
      .select('id')
      .single()

    if (error || !data || typeof data.id !== 'string') {
      return { saved: false, id: null }
    }

    return { saved: true, id: data.id }
  } catch {
    return { saved: false, id: null }
  }
}

export async function getRecentHealthCheckRuns(limit = 8): Promise<HealthCheckHistoryResult> {
  const access = await requireAdmin()
  if (!access.ok) {
    return {
      available: false,
      items: [],
      latestScheduledAt: null,
      scheduledFreshness: 'unavailable',
    }
  }

  const safeLimit = Math.max(1, Math.min(20, Math.trunc(limit) || 8))
  try {
    const service = createServiceClient()
    const { data, error } = await service
      .from('system_health_runs')
      .select(
        'id, source, status, started_at, completed_at, duration_ms, code_revision, total_checks, ok_count, warning_count, error_count',
      )
      .order('completed_at', { ascending: false })
      .limit(safeLimit)

    if (error || !data) {
      return {
        available: false,
        items: [],
        latestScheduledAt: null,
        scheduledFreshness: 'unavailable',
      }
    }

    const { data: scheduled, error: scheduledError } = await service
      .from('system_health_runs')
      .select('completed_at')
      .eq('source', 'scheduled')
      .order('completed_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (scheduledError) {
      return {
        available: true,
        items: data as HealthCheckRunSummary[],
        latestScheduledAt: null,
        scheduledFreshness: 'unavailable',
      }
    }

    const latestScheduledAt = typeof scheduled?.completed_at === 'string'
      ? scheduled.completed_at
      : null

    return {
      available: true,
      items: data as HealthCheckRunSummary[],
      latestScheduledAt,
      scheduledFreshness: getScheduledHealthFreshness(latestScheduledAt),
    }
  } catch {
    return { available: false, items: [], latestScheduledAt: null, scheduledFreshness: 'unavailable' }
  }
}
