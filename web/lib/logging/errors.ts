import { createServiceClient } from '@/lib/supabase/service'
import { createNotification } from '@/lib/notifications/server'
import { buildAdminErrorAlert } from './admin-alerts'

// ═══════════════════════════════════════════════════════════
// EAH — System Error Logging
//   • server-side فقط (يستخدم service role)
//   • fire-and-forget — مينفعش يكسر التطبيق
//   • بيقصّ stack لـ 4000 حرف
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

const MAX_STACK = 4000
const MAX_MESSAGE = 1000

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

export async function logError(input: LogErrorInput): Promise<void> {
  try {
    const supabase = createServiceClient()
    const { error } = await supabase.from('system_errors').insert({
      severity: input.severity,
      source: input.source,
      message: input.message.slice(0, MAX_MESSAGE),
      path: input.path?.slice(0, 500) ?? null,
      stack: input.stack?.slice(0, MAX_STACK) ?? null,
      user_id: input.userId ?? null,
      metadata: input.metadata ?? {},
    })
    if (!error) await notifyAdmins(input)
  } catch {
    // فشل التسجيل مينفعش يكسر الطلب الأصلي
  }
}

// wrapper يلتقط الخطأ تلقائياً
export async function captureException(
  err: unknown,
  ctx: Omit<LogErrorInput, 'message' | 'stack'>,
): Promise<void> {
  const e = err instanceof Error ? err : new Error(String(err))
  await logError({
    ...ctx,
    message: e.message,
    stack: e.stack,
  })
}
