import 'server-only'

import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'

export type TwoFactorState =
  | { enabled: false }
  | { enabled: true; enabled_at: string; backup_codes_remaining: number }

const DISABLED: TwoFactorState = { enabled: false }

export async function getTwoFactorState(userId: string): Promise<TwoFactorState> {
  let authClient: Awaited<ReturnType<typeof createClient>>
  try {
    authClient = await createClient()
  } catch (error) {
    console.error(
      '[two-factor] authentication client unavailable:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return DISABLED
  }

  let authResult: Awaited<ReturnType<typeof authClient.auth.getUser>>
  try {
    authResult = await authClient.auth.getUser()
  } catch (error) {
    console.error(
      '[two-factor] authentication lookup rejected:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return DISABLED
  }

  if (authResult.error) {
    console.error('[two-factor] authentication lookup failed:', authResult.error.message)
    return DISABLED
  }

  const user = authResult.data.user
  if (!user || user.is_anonymous || user.id !== userId) return DISABLED

  try {
    const supabase = createServiceClient()
    const { data, error } = await supabase
      .from('user_2fa')
      .select('enabled_at, backup_codes')
      .eq('user_id', user.id)
      .maybeSingle()

    if (error) {
      console.error('[two-factor] private state lookup failed:', error.message)
      return DISABLED
    }

    if (!data?.enabled_at) return DISABLED
    return {
      enabled: true,
      enabled_at: data.enabled_at,
      backup_codes_remaining: (data.backup_codes as string[] | null)?.length ?? 0,
    }
  } catch (error) {
    console.error(
      '[two-factor] private state lookup unavailable:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return DISABLED
  }
}
