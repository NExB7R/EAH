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

function isCurrentSubscription(status: string, isTrial: boolean): boolean {
  return (status === 'active' && !isTrial) || (status === 'trial' && isTrial)
}

function isWithinSubscriptionWindow(
  startsAt: string | null,
  expiresAt: string | null,
  nowMs: number,
): boolean {
  const start = startsAt === null ? null : new Date(startsAt).getTime()
  const end = expiresAt === null ? null : new Date(expiresAt).getTime()
  const hasStarted = start === null || (Number.isFinite(start) && start <= nowMs)
  const hasNotExpired = end === null || (Number.isFinite(end) && end > nowMs)
  return hasStarted && hasNotExpired
}

/**
 * Shared feature entitlement for paid subscriptions and explicitly marked
 * trials. A trial receives only the features recorded on its actual plan.
 */
export function hasActivePaidPlanFeature(
  subscription: SubscriptionEntitlementSnapshot | null,
  feature: PaidPlanFeature,
  nowMs = Date.now(),
): boolean {
  if (!subscription || !isCurrentSubscription(subscription.status, subscription.is_trial)) {
    return false
  }

  const plan = subscription.plan
  const features = Array.isArray(plan?.features) ? plan.features : []
  const price = Number(plan?.price_egp ?? 0)

  return (
    plan?.is_active === true &&
    Number.isFinite(price) &&
    price > 0 &&
    features.includes(feature) &&
    isWithinSubscriptionWindow(subscription.starts_at, subscription.expires_at, nowMs)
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
    is_active?: boolean
  } | null
}

/**
 * Insight generation follows the persisted plan features. A trial may use
 * advanced insights only when its actual trial plan explicitly includes
 * full_stats; the current featured_monthly trial does not include that feature.
 */
export function hasBusinessInsightAccess(
  subscription: BusinessInsightSubscription | null,
  isAdmin: boolean,
  nowMs = Date.now(),
): boolean {
  if (isAdmin) return true
  if (!subscription || !isCurrentSubscription(subscription.status, subscription.is_trial)) {
    return false
  }

  const plan = subscription.plan
  const price = Number(plan?.price_egp ?? 0)
  const features = Array.isArray(plan?.features) ? plan.features : []
  if (
    plan?.is_active === false ||
    !Number.isFinite(price) ||
    price <= 0 ||
    !features.includes('full_stats')
  ) {
    return false
  }

  return isWithinSubscriptionWindow(subscription.starts_at, subscription.expires_at, nowMs)
}
