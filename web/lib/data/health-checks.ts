import 'server-only'
import { createServiceClient } from '@/lib/supabase/service'
import { requireAdmin } from '@/lib/auth/admin'
import { getBusinessIdsMissingPrimaryBranch } from './health-check-utils'
import { persistHealthCheckRun } from './health-check-history'

// ═══════════════════════════════════════════════════════════
// EAH — System Health Checks (2026-11-09)
// فحوصات سريعة لصحة النظام — تستخدم قبل الإطلاق وبعده
// ═══════════════════════════════════════════════════════════

export type CheckStatus = 'ok' | 'warning' | 'error'

export type HealthCheck = {
  id: string
  label: string
  status: CheckStatus
  message: string
  details?: string
  fixable?: boolean
}

export type HealthChecksResult = {
  timestamp: string
  totalChecks: number
  okCount: number
  warnCount: number
  errCount: number
  checks: HealthCheck[]
  runId?: string | null
  durationMs?: number
  historySaved?: boolean
}

const CRITICAL_TABLES = [
  'profiles',
  'user_roles',
  'businesses',
  'business_branches',
  'business_reviews',
  'business_comments',
  'order_requests',
  'points_log',
  'standing_events',
  'notifications',
  'trust_events',
  'business_contact_methods',
  'merchant_order_settings',
  'offers',
] as const

const CRITICAL_TRIGGERS = [
  { table: 'business_reviews', name: 'trg_notify_merchant_on_review' },
  { table: 'business_reviews', name: 'trg_enforce_transaction_verified_review_insert' },
  { table: 'business_reviews', name: 'trg_refresh_reviews' },
  { table: 'auth.users', name: 'on_auth_user_created' },
] as const

async function collectHealthChecks(): Promise<HealthChecksResult> {
  const checks: HealthCheck[] = []
  const svc = createServiceClient()

  // ─── 1. DB Connection ───
  try {
    const { error } = await svc.from('profiles').select('id', { count: 'exact', head: true }).limit(1)
    checks.push({
      id: 'db-connection',
      label: 'اتصال قاعدة البيانات',
      status: error ? 'error' : 'ok',
      message: error ? 'فشل الاتصال' : 'متصل',
      details: error?.message,
    })
  } catch (e) {
    checks.push({
      id: 'db-connection',
      label: 'اتصال قاعدة البيانات',
      status: 'error',
      message: 'فشل الاتصال',
      details: e instanceof Error ? e.message : 'Unknown',
    })
  }

  // ─── 2. الجداول الحرجة ───
  const missingTables: string[] = []
  const unreadableTables: string[] = []
  for (const table of CRITICAL_TABLES) {
    try {
      const { error } = await svc.from(table).select('*', { count: 'exact', head: true }).limit(1)
      if (error) {
        if (error.code === 'PGRST205') missingTables.push(table)
        else unreadableTables.push(table)
      }
    } catch {
      unreadableTables.push(table)
    }
  }
  checks.push({
    id: 'critical-tables',
    label: `الجداول الحرجة (${CRITICAL_TABLES.length})`,
    status: missingTables.length > 0 ? 'error' : unreadableTables.length > 0 ? 'warning' : 'ok',
    message:
      missingTables.length > 0
        ? `${missingTables.length} جدول غير موجود`
        : unreadableTables.length > 0
          ? `تعذر التحقق من ${unreadableTables.length} جدول`
          : 'كل الجداول الحرجة متاحة',
    details:
      missingTables.length > 0 || unreadableTables.length > 0
        ? [
            ...(missingTables.length > 0 ? [`مفقود: ${missingTables.join(', ')}`] : []),
            ...(unreadableTables.length > 0 ? [`تعذر قراءته: ${unreadableTables.join(', ')}`] : []),
          ].join(' | ')
        : undefined,
  })

  // ─── 3. الـ Triggers الحرجة ───
  const disabledTriggers: string[] = []
  const unverifiableTriggers: string[] = []
  try {
    for (const trigger of CRITICAL_TRIGGERS) {
      const { data, error } = await svc.rpc('check_trigger_status' as never, {
        p_table: trigger.table,
        p_trigger: trigger.name,
      } as never)
      const result = data as { exists?: unknown; enabled?: unknown } | null
      if (
        error ||
        !result ||
        typeof result.exists !== 'boolean' ||
        typeof result.enabled !== 'boolean'
      ) {
        unverifiableTriggers.push(`${trigger.table}.${trigger.name}`)
        continue
      }
      if (!result.exists || !result.enabled) disabledTriggers.push(`${trigger.table}.${trigger.name}`)
    }
  } catch {
    unverifiableTriggers.push('تعذر الاتصال بفحص triggers')
  }

  checks.push({
    id: 'critical-triggers',
    label: `الـ Triggers الحرجة (${CRITICAL_TRIGGERS.length})`,
    status: unverifiableTriggers.length > 0 || disabledTriggers.length > 0 ? 'warning' : 'ok',
    message:
      unverifiableTriggers.length > 0
        ? `تعذر التحقق من ${unverifiableTriggers.length} trigger`
        : disabledTriggers.length > 0
          ? `${disabledTriggers.length} trigger معطل أو غير موجود`
          : 'كل الـ triggers الحرجة موجودة ومفعلة',
    details:
      unverifiableTriggers.length > 0 || disabledTriggers.length > 0
        ? [
            ...(unverifiableTriggers.length > 0 ? [`غير متحقق: ${unverifiableTriggers.join(', ')}`] : []),
            ...(disabledTriggers.length > 0 ? [`معطل/غير موجود: ${disabledTriggers.join(', ')}`] : []),
          ].join(' | ')
        : undefined,
  })

  // ─── 4. Data Integrity ───
  // 4a. Branches without a business
  try {
    const { count: orphanBranches, error } = await svc
      .from('business_branches')
      .select('*', { count: 'exact', head: true })
      .is('business_id', null)
    checks.push({
      id: 'orphan-branches',
      label: 'فروع بدون نشاط (orphans)',
      status: error || orphanBranches === null ? 'warning' : orphanBranches === 0 ? 'ok' : 'warning',
      message: error || orphanBranches === null
        ? 'تعذر التحقق من الفروع اليتيمة'
        : orphanBranches === 0 ? 'لا توجد فروع بدون نشاط' : `${orphanBranches} فرع بدون نشاط`,
      fixable: !error && orphanBranches !== null && orphanBranches > 0,
    })
  } catch {
    checks.push({
      id: 'orphan-branches',
      label: 'فروع بدون نشاط (orphans)',
      status: 'warning',
      message: 'تعذر التحقق من الفروع اليتيمة',
      fixable: false,
    })
  }

  // 4b. Published operational businesses without a primary branch.
  try {
    const { data: businesses, error: businessError, count: businessCount } = await svc
      .from('businesses')
      .select('id, slug', { count: 'exact' })
      .eq('is_published', true)
      .not('slug', 'ilike', 'demo-%')
      .not('slug', 'ilike', 'qa-test-%')
      .not('slug', 'ilike', 'eah-qa-test-%')
      .limit(500)

    if (businessError || businessCount === null) {
      checks.push({
        id: 'published-without-branch',
        label: 'أنشطة منشورة بدون فرع أساسي',
        status: 'warning',
        message: 'تعذر التحقق من الفروع الأساسية',
        fixable: false,
      })
    } else if (businessCount > (businesses ?? []).length) {
      checks.push({
        id: 'published-without-branch',
        label: 'أنشطة منشورة بدون فرع أساسي',
        status: 'warning',
        message: 'عدد الأنشطة يتجاوز حد الفحص الآمن؛ النتيجة جزئية وليست تأكيدًا للسلامة',
        fixable: false,
      })
    } else if (!businesses?.length) {
      checks.push({
        id: 'published-without-branch',
        label: 'أنشطة منشورة بدون فرع أساسي',
        status: 'ok',
        message: 'لا توجد أنشطة منشورة غير تجريبية',
        fixable: false,
      })
    } else {
      const ids = businesses.map((business) => business.id)
      const { data: branches, error: branchError } = await svc
        .from('business_branches')
        .select('business_id')
        .in('business_id', ids)
        .eq('is_primary', true)

      if (branchError) {
        checks.push({
          id: 'published-without-branch',
          label: 'أنشطة منشورة بدون فرع أساسي',
          status: 'warning',
          message: 'تعذر التحقق من الفروع الأساسية',
          fixable: false,
        })
      } else {
        const missing = getBusinessIdsMissingPrimaryBranch(
          businesses,
          (branches ?? []).map((branch) => branch.business_id),
        )
        checks.push({
          id: 'published-without-branch',
          label: 'أنشطة منشورة بدون فرع أساسي',
          status: missing.length === 0 ? 'ok' : 'warning',
          message: missing.length === 0
            ? 'كل الأنشطة المنشورة غير التجريبية لديها فرع أساسي'
            : `${missing.length} نشاط منشور بدون فرع أساسي`,
          fixable: missing.length > 0,
        })
      }
    }
  } catch {
    checks.push({
      id: 'published-without-branch',
      label: 'أنشطة منشورة بدون فرع أساسي',
      status: 'warning',
      message: 'تعذر التحقق من الفروع الأساسية',
      fixable: false,
    })
  }

  // 4c. Orders waiting for a response for more than 24 hours.
  try {
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    const { count: staleOrders, error } = await svc
      .from('order_requests')
      .select('*', { count: 'exact', head: true })
      .in('status', ['sent', 'seen'])
      .lt('created_at', yesterday)
    checks.push({
      id: 'stale-orders',
      label: 'طلبات عالقة (>24 ساعة)',
      status: error || staleOrders === null ? 'warning' : staleOrders === 0 ? 'ok' : 'warning',
      message: error || staleOrders === null
        ? 'تعذر التحقق من الطلبات المعلقة'
        : staleOrders === 0 ? 'لا توجد طلبات معلقة لأكثر من 24 ساعة' : `${staleOrders} طلب معلق لأكثر من 24 ساعة`,
      fixable: !error && staleOrders !== null && staleOrders > 0,
    })
  } catch {
    checks.push({
      id: 'stale-orders',
      label: 'طلبات عالقة (>24 ساعة)',
      status: 'warning',
      message: 'تعذر التحقق من الطلبات المعلقة',
      fixable: false,
    })
  }

  // ─── 5. Counts (informational) ───
  try {
    const [businessesResult, ordersResult, reviewsResult] = await Promise.all([
      svc.from('businesses')
        .select('*', { count: 'exact', head: true })
        .eq('is_published', true)
        .not('slug', 'ilike', 'demo-%')
        .not('slug', 'ilike', 'qa-test-%')
        .not('slug', 'ilike', 'eah-qa-test-%'),
      svc.from('order_requests').select('*', { count: 'exact', head: true }),
      svc.from('business_reviews').select('*', { count: 'exact', head: true }).eq('status', 'approved'),
    ])
    const queryFailed = Boolean(businessesResult.error || ordersResult.error || reviewsResult.error)
    const completeCounts =
      businessesResult.count !== null && ordersResult.count !== null && reviewsResult.count !== null
    checks.push({
      id: 'counts',
      label: 'إحصائيات سريعة',
      status: queryFailed || !completeCounts ? 'warning' : 'ok',
      message: queryFailed || !completeCounts
        ? 'تعذر التحقق من بعض الإحصائيات'
        : `أنشطة منشورة غير تجريبية: ${businessesResult.count} | طلبات: ${ordersResult.count} | تقييمات معتمدة: ${reviewsResult.count}`,
    })
  } catch {
    checks.push({
      id: 'counts',
      label: 'إحصائيات سريعة',
      status: 'warning',
      message: 'تعذر التحقق من الإحصائيات',
    })
  }

  // ─── 6. Standing System ───
  try {
    const { data, error } = await svc.rpc('can_interact' as never, {
      p_user_id: '00000000-0000-0000-0000-000000000000',
    } as never)
    checks.push({
      id: 'standing-system',
      label: 'نظام الالتزام (Standing System)',
      status: error ? 'error' : 'ok',
      message: error ? 'RPC can_interact مش موجود أو بيفشل' : 'شغال',
      details: error?.message,
    })
  } catch (e) {
    checks.push({
      id: 'standing-system',
      label: 'نظام الالتزام (Standing System)',
      status: 'error',
      message: 'فشل فحص RPC can_interact',
      details: e instanceof Error ? e.message : 'Unknown',
    })
  }

  // ─── 7. Autopilot Trigger ───
  try {
    const { data, error } = await svc.rpc('check_trigger_status' as never, {
      p_table: 'public.trust_events',
      p_trigger: 'trigger_autopilot_penalties',
    } as never)
    if (error) {
      checks.push({
        id: 'autopilot-trigger',
        label: 'Autopilot (عقوبات تلقائية)',
        status: 'warning',
        message: 'RPC check_trigger_status غير متاح',
        details: error.message,
      })
    } else {
      const d = data as { exists?: boolean; enabled?: boolean } | null
      checks.push({
        id: 'autopilot-trigger',
        label: 'Autopilot (عقوبات تلقائية)',
        status: d?.exists && d?.enabled ? 'ok' : 'error',
        message: d?.exists
          ? d?.enabled
            ? 'trigger موجود ومفعّل'
            : 'trigger موجود لكن معطل'
          : 'trigger مش موجود',
      })
    }
  } catch (e) {
    checks.push({
      id: 'autopilot-trigger',
      label: 'Autopilot (عقوبات تلقائية)',
      status: 'error',
      message: 'فشل الفحص',
      details: e instanceof Error ? e.message : 'Unknown',
    })
  }

  // ─── 8. Points System ───
  try {
    const { error } = await svc.rpc('get_user_points' as never, {
      p_user: '00000000-0000-0000-0000-000000000000',
    } as never)
    checks.push({
      id: 'points-system',
      label: 'نظام النقاط (Points System)',
      status: error ? 'error' : 'ok',
      message: error ? 'RPC get_user_points مش موجود' : 'شغال',
      details: error?.message,
    })
  } catch (e) {
    checks.push({
      id: 'points-system',
      label: 'نظام النقاط (Points System)',
      status: 'error',
      message: 'فشل فحص RPC',
    })
  }

  // ─── 9. Notifications System ───
  try {
    const { count, error } = await svc
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .limit(1)
    checks.push({
      id: 'notifications-system',
      label: 'نظام الإشعارات',
      status: error ? 'error' : 'ok',
      message: error ? 'جدول notifications مش متاح' : 'شغال',
      details: error ? error.message : `إجمالي إشعارات: ${count ?? 0}`,
    })
  } catch (e) {
    checks.push({
      id: 'notifications-system',
      label: 'نظام الإشعارات',
      status: 'error',
      message: 'فشل الفحص',
    })
  }

  // ─── 10. Feature Flags ───
  try {
    const { data, error } = await svc
      .from('feature_flags')
      .select('key, enabled')
      .limit(50)
    if (error) {
      checks.push({
        id: 'feature-flags',
        label: 'Feature Flags',
        status: 'warning',
        message: 'جدول feature_flags غير متاح (يستخدم defaults)',
      })
    } else {
      const total = data?.length ?? 0
      const enabled = (data ?? []).filter((f) => f.enabled).length
      checks.push({
        id: 'feature-flags',
        label: 'Feature Flags',
        status: 'ok',
        message: `${enabled}/${total} مفعلة`,
      })
    }
  } catch {
    checks.push({
      id: 'feature-flags',
      label: 'Feature Flags',
      status: 'warning',
      message: 'تعذر الفحص (يستخدم defaults)',
    })
  }

  // ─── 11. Business Owner Uniqueness (One merchant per business) ───
  try {
    const { data: dupOwners, error } = await svc
      .from('businesses')
      .select('owner_profile_id')
      .not('owner_profile_id', 'is', null)
    
    if (error) {
      checks.push({
        id: 'owner-uniqueness',
        label: 'تفرد مالك النشاط',
        status: 'warning',
        message: 'تعذر الفحص',
      })
    } else {
      const counts: Record<string, number> = {}
      for (const b of dupOwners ?? []) {
        const id = (b as { owner_profile_id: string }).owner_profile_id
        counts[id] = (counts[id] ?? 0) + 1
      }
      const duplicates = Object.entries(counts).filter(([, n]) => n > 1)
      checks.push({
        id: 'owner-uniqueness',
        label: 'تفرد مالك النشاط',
        status: duplicates.length === 0 ? 'ok' : 'error',
        message:
          duplicates.length === 0
            ? 'كل حساب مرتبط بنشاط واحد'
            : `${duplicates.length} حساب مرتبط بأكتر من نشاط`,
      })
    }
  } catch {
    checks.push({
      id: 'owner-uniqueness',
      label: 'تفرد مالك النشاط',
      status: 'warning',
      message: 'تعذر الفحص',
    })
  }

  // ─── ملخص ───

  const okCount = checks.filter((c) => c.status === 'ok').length
  const warnCount = checks.filter((c) => c.status === 'warning').length
  const errCount = checks.filter((c) => c.status === 'error').length

  return {
    timestamp: new Date().toISOString(),
    totalChecks: checks.length,
    okCount,
    warnCount,
    errCount,
    checks,
  }
}

async function collectAndPersistHealthChecks(
  source: 'manual' | 'scheduled' | 'assistant',
): Promise<HealthChecksResult> {
  const startedAt = new Date().toISOString()
  const startedAtMs = Date.now()
  let result: HealthChecksResult
  try {
    result = await collectHealthChecks()
  } catch {
    // Preserve a clear failed-run record without exposing provider or SQL details.
    result = {
      timestamp: new Date().toISOString(),
      totalChecks: 1,
      okCount: 0,
      warnCount: 0,
      errCount: 1,
      checks: [{
        id: 'health-check-runner',
        label: 'فحص النظام',
        status: 'error',
        message: 'تعذر إكمال الفحص. راجع سجل الأعطال.',
      }],
    }
  }
  const durationMs = Math.max(0, Date.now() - startedAtMs)
  const persisted = await persistHealthCheckRun({
    source,
    startedAt,
    completedAt: result.timestamp,
    durationMs,
    result,
  })

  return {
    ...result,
    runId: persisted.id,
    durationMs,
    historySaved: persisted.saved,
  }
}

export async function runHealthChecks(source: 'manual' | 'assistant' = 'manual'): Promise<HealthChecksResult> {
  const access = await requireAdmin()
  if (!access.ok) {
    return {
      timestamp: new Date().toISOString(),
      totalChecks: 0,
      okCount: 0,
      warnCount: 0,
      errCount: 1,
      checks: [{ id: 'auth', label: 'صلاحيات الأدمن', status: 'error', message: 'غير مصرح' }],
      runId: null,
      durationMs: 0,
      historySaved: false,
    }
  }
  return collectAndPersistHealthChecks(source)
}

export async function runScheduledHealthChecks(): Promise<HealthChecksResult> {
  return collectAndPersistHealthChecks('scheduled')
}
