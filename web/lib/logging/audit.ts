import type { SupabaseClient } from '@supabase/supabase-js'
import { sanitizeLogMetadata } from './sanitize'

// ═══════════════════════════════════════════════════════════
// EAH — Audit Log Helper (Admin actions)
// ═══════════════════════════════════════════════════════════

export type AuditInput = {
  actorUserId: string
  action: string
  entityType: string
  entityId?: string | null
  metadata?: Record<string, unknown>
  beforeData?: Record<string, unknown> | null
  afterData?: Record<string, unknown> | null
}

/**
 * Persists a privacy-filtered audit event.
 * Returns false on every persistence failure so sensitive callers can fail
 * closed when the operation's audit record is a required control.
 */
export async function logAudit(supabase: SupabaseClient, input: AuditInput): Promise<boolean> {
  try {
    const { error } = await supabase.from('audit_logs').insert({
      actor_user_id: input.actorUserId,
      action: input.action,
      entity_type: input.entityType,
      entity_id: input.entityId ?? null,
      metadata: sanitizeLogMetadata(input.metadata),
      before_data: input.beforeData ? sanitizeLogMetadata(input.beforeData) : null,
      after_data: input.afterData ? sanitizeLogMetadata(input.afterData) : null,
    })
    return !error
  } catch {
    // Audit failure must be observable to callers without leaking the exception.
    return false
  }
}

export type AuditPhase = 'requested' | 'succeeded' | 'failed'

/**
 * Records a lifecycle phase around a privileged application action.
 * Call with phase='requested' before performing the mutation. If it returns
 * false, the caller must stop and must not continue with the mutation.
 * Record succeeded/failed after the operation; a missing outcome leaves the
 * durable request event available for investigation.
 */
export async function logAuditPhase(
  supabase: SupabaseClient,
  input: AuditInput,
  phase: AuditPhase,
): Promise<boolean> {
  return logAudit(supabase, {
    ...input,
    action: `${input.action}.${phase}`,
    metadata: { ...(input.metadata ?? {}), audit_phase: phase },
  })
}
