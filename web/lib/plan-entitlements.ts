export type PaidPlanFeature =
  | 'featured_badge'
  | 'featured_home'
  | 'offers_gallery'
  | 'full_stats'
  | 'pdf_reports'
  | 'trend_eligibility'
  | 'reply_to_reviews'
  | 'crm_basic'
  | 'crm_full'
  | 'dedicated_support'

export type SubscriptionEntitlementSnapshot = {
  status: string
  is_trial: boolean
  starts_at: string | null
  expires_at: string | null
  plan: {
    price_egp: number | string | null
    features: unknown
    is_active: boolean
  } | null
}

/** Pure eligibility rule shared by public placement and admin controls. */
export function hasActivePaidPlanFeature(
  subscription: SubscriptionEntitlementSnapshot | null,
  feature: PaidPlanFeature,
  nowMs = Date.now(),
): boolean {
  if (!subscription) return false

  const plan = subscription.plan
  const features = Array.isArray(plan?.features) ? plan.features : []
  const price = Number(plan?.price_egp ?? 0)
  const startsAt = subscription.starts_at ? new Date(subscription.starts_at).getTime() : null
  const expiresAt = subscription.expires_at ? new Date(subscription.expires_at).getTime() : null
  const hasStarted =
    startsAt === null || (Number.isFinite(startsAt) && startsAt <= nowMs)
  const hasNotExpired =
    expiresAt === null || (Number.isFinite(expiresAt) && expiresAt > nowMs)

  return (
    subscription.status === 'active' &&
    !subscription.is_trial &&
    plan?.is_active === true &&
    Number.isFinite(price) &&
    price > 0 &&
    hasStarted &&
    hasNotExpired &&
    features.includes(feature)
  )
}


export type BusinessInsightSubscription = {
  status: string
  is_trial: boolean
  starts_at: string | null
  expires_at: string | null
  plan: {
    price_egp: number | string | null
    features: unknown
  } | null
}

/**
 * Business insight generation follows the persisted plan entitlement rather
 * than plan-code labels, which vary across the active monthly/term catalogue.
 * Only a paid, active, non-trial plan with full_stats may generate reports.
 */
export function hasBusinessInsightAccess(
  subscription: BusinessInsightSubscription | null,
  isAdmin: boolean,
  nowMs = Date.now(),
): boolean {
  if (isAdmin) return true

  if (!subscription || subscription.status !== 'active' || subscription.is_trial) {
    return false
  }

  const plan = subscription.plan
  const price = Number(plan?.price_egp ?? 0)
  const features = Array.isArray(plan?.features) ? plan.features : []
  if (!Number.isFinite(price) || price <= 0 || !features.includes('full_stats')) {
    return false
  }

  const startsAt =
    subscription.starts_at === null ? null : new Date(subscription.starts_at).getTime()
  const expiresAt =
    subscription.expires_at === null ? null : new Date(subscription.expires_at).getTime()

  const hasStarted = startsAt === null || (Number.isFinite(startsAt) && startsAt <= nowMs)
  const hasNotExpired = expiresAt === null || (Number.isFinite(expiresAt) && expiresAt > nowMs)

  return hasStarted && hasNotExpired
}
