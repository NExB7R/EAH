import 'server-only'

import { createNotification } from '@/lib/notifications/server'
import { createServiceClient } from '@/lib/supabase/service'

type SubscriptionRequestNotification = {
  businessName: string
  planName: string
  priceEgp: number
}

/**
 * Notification delivery is a best-effort side effect. The subscription request
 * is already persisted before this helper is called, so no notification failure
 * may bubble up and make the seller believe that the request was not created.
 */
export async function notifyAdminsOfSubscriptionRequest(
  input: SubscriptionRequestNotification,
): Promise<void> {
  try {
    const service = createServiceClient()
    const { data: admins, error } = await service
      .from('user_roles')
      .select('user_id')
      .eq('role', 'super_admin')

    if (error) {
      console.error('[subscription-request] admin lookup failed:', error.message)
      return
    }

    const adminIds = (admins ?? [])
      .map((admin) => admin.user_id)
      .filter((userId): userId is string => typeof userId === 'string' && userId.length > 0)

    if (adminIds.length === 0) return

    const outcomes = await Promise.allSettled(
      adminIds.map((userId) =>
        createNotification({
          userId,
          type: 'admin',
          title: 'طلب اشتراك جديد',
          body: `${input.businessName} طلب "${input.planName}" (${input.priceEgp} ج.م)`,
          deepLink: '/admin/subscriptions',
        }),
      ),
    )
    const failures = outcomes.filter((outcome) => outcome.status === 'rejected').length
    if (failures > 0) {
      console.error('[subscription-request] admin notification delivery failed:', {
        failed: failures,
        total: outcomes.length,
      })
    }
  } catch (error) {
    console.error(
      '[subscription-request] notification setup failed:',
      error instanceof Error ? error.message : 'unknown error',
    )
  }
}
