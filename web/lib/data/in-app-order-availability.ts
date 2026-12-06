import 'server-only'

import { createServiceClient } from '@/lib/supabase/service'
import {
  isInAppOrderOperational,
  isMerchantOrderOwnerRole,
  type InAppOrderBusinessCandidate,
} from './in-app-order-availability-core'

type ServiceClient = ReturnType<typeof createServiceClient>
type BusinessCandidate = InAppOrderBusinessCandidate

/**
 * Returns only activity IDs whose in-platform order workflow is currently usable.
 * The linked account must still have the merchant role; ownership alone is not
 * sufficient. Settings and role reads both fail closed.
 */
export async function getInAppOrderAvailableBusinessIds(
  supabase: ServiceClient,
  businesses: BusinessCandidate[],
  nowMs = Date.now(),
): Promise<Set<string>> {
  const candidates = businesses.filter(
    (business) =>
      typeof business.id === 'string' &&
      business.id.trim().length > 0 &&
      business.accepts_online_orders === true &&
      typeof business.owner_profile_id === 'string' &&
      business.owner_profile_id.trim().length > 0,
  )
  const ids = [...new Set(candidates.map((business) => business.id))]
  const available = new Set<string>()
  if (ids.length === 0) return available

  const ownerIds = [
    ...new Set(
      candidates
        .map((business) => business.owner_profile_id)
        .filter((ownerId): ownerId is string => typeof ownerId === 'string'),
    ),
  ]

  const [settingsResult, rolesResult] = await Promise.all([
    supabase
      .from('merchant_order_settings')
      .select(
        'business_id, orders_enabled, deadline_minutes, delivery_eta_minutes, offline_mode, offline_until, suspended_until',
      )
      .in('business_id', ids),
    supabase.from('user_roles').select('user_id, role').in('user_id', ownerIds),
  ])

  if (settingsResult.error || rolesResult.error) {
    console.error('[in-app-order-availability] batch lookup failed', {
      settings: settingsResult.error?.message,
      ownerRoles: rolesResult.error?.message,
    })
    return available
  }

  const settingsByBusiness = new Map(
    (settingsResult.data ?? []).map((settings) => [settings.business_id, settings]),
  )
  const roleByOwner = new Map(
    (rolesResult.data ?? []).map((row) => [row.user_id, row.role]),
  )

  for (const business of candidates) {
    const ownerRole = roleByOwner.get(String(business.owner_profile_id))
    const settings = settingsByBusiness.get(business.id)
    if (
      isInAppOrderOperational(
        business.accepts_online_orders,
        business.owner_profile_id,
        ownerRole,
        settings
          ? {
              orders_enabled: settings.orders_enabled,
              deadline_minutes: settings.deadline_minutes,
              delivery_eta_minutes: settings.delivery_eta_minutes,
              offline_mode: settings.offline_mode,
              offline_until: settings.offline_until,
              suspended_until: settings.suspended_until,
            }
          : null,
        nowMs,
      )
    ) {
      available.add(business.id)
    }
  }

  return available
}
