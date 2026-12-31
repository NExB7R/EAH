import 'server-only'
import { createServiceClient } from '@/lib/supabase/service'
import { sanitizeLogMetadata } from '@/lib/logging/sanitize'

const ALLOWED_ACTIONS = new Set([
  'profile.name_update',
  'profile.avatar_upload',
  'profile.avatar_delete',
])

type Input = {
  userId: string
  action: string
  entityType?: string
  entityId?: string
  metadata?: Record<string, unknown>
}

/** Returns true only after the allowed event has been persisted. */
export async function logUserEvent(input: Input): Promise<boolean> {
  if (!ALLOWED_ACTIONS.has(input.action)) return false
  try {
    const supabase = createServiceClient()
    const { error } = await supabase.from('audit_logs').insert({
      actor_user_id: input.userId,
      action: input.action,
      entity_type: input.entityType ?? 'user',
      entity_id: input.entityId ?? null,
      metadata: sanitizeLogMetadata(input.metadata),
    })
    return !error
  } catch {
    // Audit failure must be observable to callers without leaking the exception.
    return false
  }
}
