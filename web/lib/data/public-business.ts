import type { Business, PublicBusiness } from './businesses'

/**
 * Only this projection may cross into public browser components.
 * Ranking and publication controls are consumed before this function runs.
 */
const PRIVATE_BUSINESS_FIELDS = new Set<string>([
  'owner_profile_id',
  'successful_orders',
  'verified_at',
  'trust_score',
  'trust_tier',
  'trust_updated_at',
  'velocity_score',
  'engagement_score',
  'diversity_score',
  'featured_order',
  'featured_until',
  'featured_pin',
  'new_until',
  'open_now_override',
  'accepts_online_orders',
  'response_time_avg_seconds',
  'response_rate',
  'last_activity_at',
])

/**
 * Only this projection may cross into public browser components.
 * Ranking and publication controls are consumed before this function runs.
 */
export function toPublicBusiness(business: Business): PublicBusiness {
  const publicFields = Object.fromEntries(
    Object.entries(business).filter(([key]) => !PRIVATE_BUSINESS_FIELDS.has(key)),
  ) as unknown as PublicBusiness

  const hasApprovedCustomType = business.business_type_status === 'approved'
  return {
    ...publicFields,
    business_type_status: hasApprovedCustomType ? 'approved' : null,
    custom_business_type: hasApprovedCustomType ? business.custom_business_type ?? null : null,
  }
}
