import 'server-only'

import { createServiceClient } from '@/lib/supabase/service'
import type { createClient } from '@/lib/supabase/server'
import { requireSuccessfulQuery } from './query-result'

type ServerClient = Awaited<ReturnType<typeof createClient>>

const ACCOUNT_POINTS_ERROR = 'تعذر تحميل ملخص حسابك. حاول إعادة تحميل الصفحة.'

/**
 * Read only the current account's points using the server-only RPC.
 *
 * The RPC is intentionally not executable by browser roles. Confirm the
 * request's authenticated subject here before using the trusted service client.
 */
export async function getAccountPointsBalance(
  userId: string,
  authClient: ServerClient,
): Promise<number> {
  try {
    const {
      data: { user },
      error: authError,
    } = await authClient.auth.getUser()

    if (authError || !user || user.is_anonymous || user.id !== userId) {
      throw new Error(ACCOUNT_POINTS_ERROR)
    }

    const result = await createServiceClient().rpc('get_user_points' as never, {
      p_user: user.id,
    })
    return requireSuccessfulQuery(result, ACCOUNT_POINTS_ERROR) ?? 0
  } catch {
    throw new Error(ACCOUNT_POINTS_ERROR)
  }
}
