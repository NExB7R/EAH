import 'server-only'

import { createServiceClient } from '@/lib/supabase/service'

/**
 * A database migration writes this marker only after installing the atomic
 * subscription RPCs and their service-role grants. Missing or malformed
 * markers keep seller and admin trial activation disabled.
 */
export async function isAtomicSubscriptionRuntimeReady(): Promise<boolean> {
  try {
    const service = createServiceClient()
    const { data, error } = await service
      .from('app_settings')
      .select('value')
      .eq('key', 'subscription_trial_runtime')
      .maybeSingle()

    if (error || !data?.value || typeof data.value !== 'object') return false

    const value = data.value as Record<string, unknown>
    return value.enabled === true && Number(value.atomic_rpc_version) === 3
  } catch {
    return false
  }
}
