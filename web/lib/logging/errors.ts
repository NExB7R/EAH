import { createServiceClient } from '@/lib/supabase/service'
import { createNotification } from '@/lib/notifications/server'
import { buildAdminErrorAlert } from './admin-alerts'
import { sanitizeLogPayload } from './sanitize'

// ═══════════════════════════════════════════════════════════
// EAH — System Error Logging
//   • server-side فقط (يستخدم service role)
//   • ينقّي الرسائل والبيانات قبل التخزين
//   • فشل التسجيل لا يكسر مسار التطبيق الأصلي
// ═══════════════════════════════════════════════════════════

export type ErrorSeverity = 'low' | 'medium' | 'high' | 'critical'
export type ErrorSource = 'server' | 'api' | 'cron' | 'client'

export type LogErrorInput = {
  severity: ErrorSeverity
  source: ErrorSource
  message: string
  path?: string
  stack?: string
  userId?: string
  metadata?: Record<string, unknown>
}

async function notifyAdmins(input: LogErrorInput): Promise<void> {
  const alert = buildAdminErrorAlert(input.severity)
  if (!alert) return

  try {
    const supabase = createServiceClient()
    const { data: admins, error: adminError } = await supabase
      .from('user_roles')
      .select('user_id')
      .eq('role', 'super_admin')
      .limit(5)
    if (adminError || !admins?.length) return

    const cutoff = new Date(Date.now() - 15 * 60 * 1000).toISOString()
    for (const admin of admins) {
      const { data: recent, error: lookupError } = await supabase
        .from('notifications')
        .select('id')
        .eq('user_id', admin.user_id)
        .eq('notification_type', 'admin')
        .eq('title', alert.title)
        .gte('created_at', cutoff)
        .limit(1)
        .maybeSingle()
      if (lookupError || recent) continue

      await createNotification({
        userId: admin.user_id,
        type: 'admin',
        title: alert.title,
        body: alert.body,
        deepLink: alert.deepLink,
        push: false,
      })
    }
  } catch {
    // Alert delivery must never interfere with the original error path.
  }
}

/**
 * Returns true only when the event was persisted. Callers may ignore the
 * result when logging is best-effort, but ingestion endpoints must not claim
 * success when the database did not accept the event.
 */
export async function logError(input: LogErrorInput): Promise<boolean> {
  try {
    const payload = sanitizeLogPayload(input)
    const safeInput: LogErrorInput = {
      severity: input.severity,
      source: input.source,
      message: payload.message,
      path: payload.path,
      stack: payload.stack,
      userId: input.userId,
      metadata: payload.metadata,
    }

    const supabase = createServiceClient()
    const { error } = await supabase.from('system_errors').insert({
      severity: safeInput.severity,
      source: safeInput.source,
      message: safeInput.message,
      path: safeInput.path ?? null,
      stack: safeInput.stack ?? null,
      user_id: safeInput.userId ?? null,
      metadata: safeInput.metadata ?? {},
    })
    if (error) return false

    await notifyAdmins(safeInput)
    return true
  } catch {
    // Logging must not break the application request that produced the error.
    return false
  }
}

// wrapper يلتقط الخطأ تلقائياً
export async function captureException(
  err: unknown,
  ctx: Omit<LogErrorInput, 'message' | 'stack'>,
): Promise<boolean> {
  const e = err instanceof Error ? err : new Error(String(err))
  return logError({
    ...ctx,
    message: e.message,
    stack: e.stack,
  })
}
