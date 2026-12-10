import 'server-only'

import { requireAdmin } from '@/lib/auth/admin'
import { createServiceClient } from '@/lib/supabase/service'

/**
 * This is deliberately separate from the subscription RPC marker.
 *
 * The current live database has a legacy businesses trigger that can create a
 * trial as a side effect of INSERT/owner_profile_id changes. This gate may be
 * opened only by a reviewed database migration after that trigger and function
 * are removed and the migration's QA assertions pass.
 */
export function isBusinessOwnerLinkRuntimeMarkerReady(value: unknown): boolean {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false

  const marker = value as Record<string, unknown>
  return (
    marker.enabled === true &&
    marker.legacy_owner_trial_trigger_removed === true &&
    Number(marker.version) === 1
  )
}

export async function isBusinessOwnerLinkRuntimeReady(): Promise<boolean> {
  const access = await requireAdmin()
  if (!access.ok) return false

  try {
    const service = createServiceClient()
    const { data, error } = await service
      .from('app_settings')
      .select('value')
      .eq('key', 'business_owner_link_runtime')
      .maybeSingle()

    if (error) return false
    return isBusinessOwnerLinkRuntimeMarkerReady(data?.value)
  } catch {
    return false
  }
}
