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

/**
 * Records a best-effort audit event after an already-committed action.
 * A failed audit write is observable but must not falsely report that the
 * underlying business mutation was rolled back.
 */
export async function logAuditBestEffort(
  supabase: SupabaseClient,
  input: AuditInput,
  source: string,
): Promise<boolean> {
  const saved = await logAudit(supabase, input)
  if (!saved) {
    console.error('[audit] failed to persist event', {
      source: source.slice(0, 80),
      action: input.action,
    })
  }
  return saved
}

export type AuditPhase = 'requested' | 'succeeded' | 'failed'

/**
 * Records the lifecycle of a privileged action. Call requested before the
 * mutation and stop if it cannot be persisted. Record the outcome afterward.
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
