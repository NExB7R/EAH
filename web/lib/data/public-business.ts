import type { Business, PublicBusiness } from './businesses'

/**
 * Only this projection may cross into public browser components.
 * Ranking and publication controls are consumed before this function runs.
 */
export function toPublicBusiness(business: Business): PublicBusiness {
  const {
    owner_profile_id: _ownerProfileId,
    verified_at: _verifiedAt,
    trust_score: _trustScore,
    trust_tier: _trustTier,
    trust_updated_at: _trustUpdatedAt,
    velocity_score: _velocityScore,
    engagement_score: _engagementScore,
    diversity_score: _diversityScore,
    featured_order: _featuredOrder,
    featured_until: _featuredUntil,
    featured_pin: _featuredPin,
    new_until: _newUntil,
    open_now_override: _openNowOverride,
    accepts_online_orders: _acceptsOnlineOrders,
    response_time_avg_seconds: _responseTimeAvgSeconds,
    response_rate: _responseRate,
    last_activity_at: _lastActivityAt,
    ...publicFields
  } = business as Business & { trust_updated_at?: string | null }

  const hasApprovedCustomType = business.business_type_status === 'approved'
  return {
    ...publicFields,
    business_type_status: hasApprovedCustomType ? 'approved' : null,
    custom_business_type: hasApprovedCustomType ? business.custom_business_type ?? null : null,
  }
}
