import 'server-only'
import { createServiceClient } from '@/lib/supabase/service'
import { logAudit } from '@/lib/logging/audit'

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
    return logAudit(supabase, {
      actorUserId: input.userId,
      action: input.action,
      entityType: input.entityType ?? 'user',
      entityId: input.entityId ?? null,
      metadata: input.metadata,
    })
  } catch {
    // Audit failure must be observable to callers without leaking the exception.
    return false
  }
}
