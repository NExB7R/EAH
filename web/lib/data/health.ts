import { createServiceClient } from '@/lib/supabase/service'
import { requireAdmin } from '@/lib/auth/admin'
import { getVerifiedCount } from '@/lib/launch-readiness-utils'
import { redactLogText, sanitizeLogPayload } from '@/lib/logging/sanitize'

// ═══════════════════════════════════════════════════════════
// EAH — System Health data
// ═══════════════════════════════════════════════════════════

export type SystemError = {
  id: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  source: string
  path: string | null
  message: string
  user_id: string | null
  metadata: Record<string, unknown>
  resolved_at: string | null
  created_at: string
}

const SAFE_ERROR_SOURCES = new Set(['server', 'api', 'cron', 'client'])

export function sanitizeSystemErrorForDisplay(error: SystemError): SystemError {
  const safe = sanitizeLogPayload({
    message: error.message,
    path: error.path ?? undefined,
    metadata: error.metadata,
  })

  return {
    ...error,
    source: SAFE_ERROR_SOURCES.has(error.source) ? error.source : 'unknown',
    path: safe.path ?? null,
    message: safe.message,
    metadata: safe.metadata ?? {},
  }
}

export type HealthSummary = {
  available: boolean
  topPathsAvailable: boolean
  last24h: number | null
  last7d: number | null
  unresolved: number | null
  critical24h: number | null
  topPaths: { path: string; count: number }[]
}

export type HealthErrorsResult =
  { available: true; items: SystemError[] } | { available: false; items: [] }

function unavailableHealthSummary(): HealthSummary {
  return {
    available: false,
    topPathsAvailable: false,
    last24h: null,
    last7d: null,
    unresolved: null,
    critical24h: null,
    topPaths: [],
  }
}

export async function getHealthSummary(): Promise<HealthSummary> {
  const access = await requireAdmin()
  if (!access.ok) return unavailableHealthSummary()

  let supabase: ReturnType<typeof createServiceClient>
  try {
    supabase = createServiceClient()
  } catch {
    return unavailableHealthSummary()
  }
  const now = Date.now()
  const d1 = new Date(now - 24 * 60 * 60 * 1000).toISOString()
  const d7 = new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString()

  const [r24, r7, unresolved, critical] = await Promise.all([
    supabase
      .from('system_errors')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', d1),
    supabase
      .from('system_errors')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', d7),
    supabase
      .from('system_errors')
      .select('id', { count: 'exact', head: true })
      .is('resolved_at', null),
    supabase
      .from('system_errors')
      .select('id', { count: 'exact', head: true })
      .eq('severity', 'critical')
      .gte('created_at', d1),
  ])

  // top paths (24h)
  const { data: pathsRaw, error: pathsError } = await supabase
    .from('system_errors')
    .select('path')
    .gte('created_at', d1)
    .not('path', 'is', null)
    .limit(500)

  if (r24.error)
    console.error('[admin-health] 24h summary query failed:', redactLogText(r24.error.message))
  if (r7.error)
    console.error('[admin-health] 7d summary query failed:', redactLogText(r7.error.message))
  if (unresolved.error)
    console.error(
      '[admin-health] unresolved summary query failed:',
      redactLogText(unresolved.error.message),
    )
  if (critical.error)
    console.error(
      '[admin-health] critical summary query failed:',
      redactLogText(critical.error.message),
    )
  if (pathsError)
    console.error('[admin-health] top-paths query failed:', redactLogText(pathsError.message))

  const counts = new Map<string, number>()
  for (const row of pathsRaw ?? []) {
    const p = (row as { path: string }).path
    if (p) {
      const safePath = sanitizeLogPayload({ message: '', path: p }).path ?? ''
      if (safePath) counts.set(safePath, (counts.get(safePath) ?? 0) + 1)
    }
  }
  const topPaths = Array.from(counts.entries())
    .map(([path, count]) => ({ path, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  const last24h = getVerifiedCount(r24.count, r24.error)
  const last7d = getVerifiedCount(r7.count, r7.error)
  const unresolvedCount = getVerifiedCount(unresolved.count, unresolved.error)
  const critical24h = getVerifiedCount(critical.count, critical.error)
  const topPathsAvailable = !pathsError

  return {
    available:
      last24h !== null &&
      last7d !== null &&
      unresolvedCount !== null &&
      critical24h !== null &&
      topPathsAvailable,
    topPathsAvailable,
    last24h,
    last7d,
    unresolved: unresolvedCount,
    critical24h,
    topPaths: topPathsAvailable ? topPaths : [],
  }
}

export async function getRecentErrors(limit = 50, onlyUnresolved = false): Promise<SystemError[]> {
  const access = await requireAdmin()
  if (!access.ok) return []

  const supabase = createServiceClient()
  const safeLimit = Math.max(1, Math.min(100, Math.trunc(limit) || 50))
  let q = supabase
    .from('system_errors')
    .select('id, severity, source, path, message, user_id, metadata, resolved_at, created_at')
    .order('created_at', { ascending: false })
    .limit(safeLimit)
  if (onlyUnresolved) q = q.is('resolved_at', null)
  const { data } = await q
  return ((data ?? []) as SystemError[]).map(sanitizeSystemErrorForDisplay)
}

export type HealthFilter = {
  severity?: string
  resolved?: 'all' | 'unresolved' | 'resolved'
  q?: string
  limit?: number
}

export async function getErrorsWithFilters(filter: HealthFilter): Promise<HealthErrorsResult> {
  const access = await requireAdmin()
  if (!access.ok) return { available: false, items: [] }

  let supabase: ReturnType<typeof createServiceClient>
  try {
    supabase = createServiceClient()
  } catch {
    return { available: false, items: [] }
  }
  const limit = Math.max(1, Math.min(200, Math.trunc(filter.limit ?? 100) || 100))
  const q = (filter.q ?? '').trim().toLowerCase().slice(0, 100)

  let query = supabase
    .from('system_errors')
    .select('id, severity, source, path, message, user_id, metadata, resolved_at, created_at')
    .order('created_at', { ascending: false })
    .limit(q ? Math.max(limit, 300) : limit)

  if (filter.severity && filter.severity !== 'all') {
    query = query.eq('severity', filter.severity)
  }
  if (filter.resolved === 'unresolved') {
    query = query.is('resolved_at', null)
  } else if (filter.resolved === 'resolved') {
    query = query.not('resolved_at', 'is', null)
  }

  const { data, error } = await query
  if (error || data === null) {
    console.error(
      '[admin-health] filtered error query failed:',
      redactLogText(error?.message ?? 'No data returned'),
    )
    return { available: false, items: [] }
  }
  let rows = (data as SystemError[]).map(sanitizeSystemErrorForDisplay)

  if (q) {
    rows = rows.filter(
      (e) =>
        e.message.toLowerCase().includes(q) ||
        e.source.toLowerCase().includes(q) ||
        (e.path ?? '').toLowerCase().includes(q),
    )
  }

  return { available: true, items: rows.slice(0, limit) }
}
