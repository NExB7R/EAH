import { describe, expect, it } from 'vitest'
import {
  hasActivePaidPlanFeature,
  hasBusinessInsightAccess,
  type BusinessInsightSubscription,
  type SubscriptionEntitlementSnapshot,
} from './plan-entitlements'

const NOW = Date.parse('2026-11-03T12:00:00.000Z')

function subscription(
  overrides: Partial<SubscriptionEntitlementSnapshot> = {},
): SubscriptionEntitlementSnapshot {
  return {
    status: 'active',
    is_trial: false,
    starts_at: '2026-11-01T00:00:00.000Z',
    expires_at: '2026-12-01T00:00:00.000Z',
    plan: {
      price_egp: 500,
      features: ['featured_badge', 'featured_home'],
      is_active: true,
    },
    ...overrides,
  }
}

describe('paid subscription feature eligibility', () => {
  it('rejects a missing subscription snapshot', () => {
    expect(hasActivePaidPlanFeature(null, 'offers_gallery', NOW)).toBe(false)
  })

  it('allows a live paid non-trial plan that explicitly grants homepage placement', () => {
    expect(hasActivePaidPlanFeature(subscription(), 'featured_home', NOW)).toBe(true)
  })

  it('grants paid offer gallery only when the active plan explicitly includes it', () => {
    const offersPlan = subscription({
      plan: {
        price_egp: 150,
        features: ['offers_gallery'],
        is_active: true,
      },
    })
    expect(hasActivePaidPlanFeature(offersPlan, 'offers_gallery', NOW)).toBe(true)
    expect(hasActivePaidPlanFeature(subscription(), 'offers_gallery', NOW)).toBe(false)
  })

  it('distinguishes a Featured badge from a Featured homepage placement', () => {
    const badgeOnly = subscription({
      plan: {
        price_egp: 300,
        features: ['featured_badge'],
        is_active: true,
      },
    })

    expect(hasActivePaidPlanFeature(badgeOnly, 'featured_badge', NOW)).toBe(true)
    expect(hasActivePaidPlanFeature(badgeOnly, 'featured_home', NOW)).toBe(false)
  })

  it('rejects free subscriptions and free plans', () => {
    expect(
      hasActivePaidPlanFeature(
        subscription({ plan: { price_egp: 0, features: ['featured_home'], is_active: true } }),
        'featured_home',
        NOW,
      ),
    ).toBe(false)
  })

  it('grants an explicitly entitled feature during a valid trial', () => {
    expect(
      hasActivePaidPlanFeature(
        subscription({ is_trial: true, status: 'trial' }),
        'featured_home',
        NOW,
      ),
    ).toBe(true)
  })

  it('rejects inconsistent trial flags and statuses', () => {
    expect(
      hasActivePaidPlanFeature(
        subscription({ is_trial: true, status: 'active' }),
        'featured_home',
        NOW,
      ),
    ).toBe(false)
    expect(
      hasActivePaidPlanFeature(
        subscription({ is_trial: false, status: 'trial' }),
        'featured_home',
        NOW,
      ),
    ).toBe(false)
  })

  it('rejects inactive, not-yet-started, and expired subscriptions', () => {
    expect(hasActivePaidPlanFeature(subscription({ status: 'cancelled' }), 'featured_home', NOW)).toBe(false)
    expect(
      hasActivePaidPlanFeature(
        subscription({ starts_at: '2026-11-04T00:00:00.000Z' }),
        'featured_home',
        NOW,
      ),
    ).toBe(false)
    expect(
      hasActivePaidPlanFeature(
        subscription({ expires_at: '2026-11-02T00:00:00.000Z' }),
        'featured_home',
        NOW,
      ),
    ).toBe(false)
  })

  it('rejects missing start or expiry dates on paid and trial entitlements', () => {
    expect(
      hasActivePaidPlanFeature(
        subscription({ starts_at: null, expires_at: null }),
        'featured_home',
        NOW,
      ),
    ).toBe(false)
    expect(
      hasActivePaidPlanFeature(
        subscription({ starts_at: '2026-11-01T00:00:00.000Z', expires_at: null }),
        'featured_home',
        NOW,
      ),
    ).toBe(false)
    expect(
      hasActivePaidPlanFeature(
        subscription({ status: 'trial', is_trial: true, starts_at: null }),
        'featured_home',
        NOW,
      ),
    ).toBe(false)
  })
})


const INSIGHT_NOW = Date.parse('2026-11-15T12:00:00.000Z')

function insightSubscription(
  overrides: Partial<BusinessInsightSubscription> = {},
): BusinessInsightSubscription {
  return {
    status: 'active',
    is_trial: false,
    starts_at: '2026-11-01T00:00:00.000Z',
    expires_at: '2026-12-01T00:00:00.000Z',
    plan: { price_egp: 300, features: ['basic_stats', 'full_stats'] },
    ...overrides,
  }
}

describe('business insight access', () => {
  it('allows any active paid term when the persisted plan grants full_stats', () => {
    expect(hasBusinessInsightAccess(insightSubscription(), false, INSIGHT_NOW)).toBe(true)
    expect(
      hasBusinessInsightAccess(
        insightSubscription({ plan: { price_egp: 4800, features: ['full_stats', 'dedicated_support'] } }),
        false,
        INSIGHT_NOW,
      ),
    ).toBe(true)
  })

  it('rejects plans that do not explicitly grant full_stats', () => {
    expect(
      hasBusinessInsightAccess(
        insightSubscription({ plan: { price_egp: 150, features: ['basic_stats'] } }),
        false,
        INSIGHT_NOW,
      ),
    ).toBe(false)
    expect(
      hasBusinessInsightAccess(
        insightSubscription({ plan: { price_egp: 425, features: ['featured_badge'] } }),
        false,
        INSIGHT_NOW,
      ),
    ).toBe(false)
  })

  it('rejects free plans even when full_stats is present', () => {
    expect(
      hasBusinessInsightAccess(
        insightSubscription({ plan: { price_egp: 0, features: ['full_stats'] } }),
        false,
        INSIGHT_NOW,
      ),
    ).toBe(false)
  })

  it('rejects pending, cancelled and trials without the requested feature', () => {
    expect(
      hasBusinessInsightAccess(
        insightSubscription({ status: 'pending' }),
        false,
        INSIGHT_NOW,
      ),
    ).toBe(false)
    expect(
      hasBusinessInsightAccess(
        insightSubscription({ status: 'cancelled' }),
        false,
        INSIGHT_NOW,
      ),
    ).toBe(false)
    expect(
      hasBusinessInsightAccess(
        insightSubscription({
          status: 'trial',
          is_trial: true,
          plan: { price_egp: 150, features: ['basic_stats'], is_active: true },
        }),
        false,
        INSIGHT_NOW,
      ),
    ).toBe(false)
  })

  it('allows advanced insights during a trial only when the trial plan explicitly grants full_stats', () => {
    expect(
      hasBusinessInsightAccess(
        insightSubscription({
          status: 'trial',
          is_trial: true,
          plan: { price_egp: 300, features: ['full_stats'], is_active: true },
        }),
        false,
        INSIGHT_NOW,
      ),
    ).toBe(true)
  })

  it('rejects subscriptions that have not started or have expired', () => {
    expect(
      hasBusinessInsightAccess(
        insightSubscription({ starts_at: '2026-11-16T00:00:00.000Z' }),
        false,
        INSIGHT_NOW,
      ),
    ).toBe(false)
    expect(
      hasBusinessInsightAccess(
        insightSubscription({ expires_at: '2026-11-15T12:00:00.000Z' }),
        false,
        INSIGHT_NOW,
      ),
    ).toBe(false)
  })

  it('rejects malformed dates and missing subscriptions', () => {
    expect(
      hasBusinessInsightAccess(
        insightSubscription({ starts_at: 'not-a-date' }),
        false,
        INSIGHT_NOW,
      ),
    ).toBe(false)
    expect(hasBusinessInsightAccess(null, false, INSIGHT_NOW)).toBe(false)
  })

  it('rejects missing paid date bounds and preserves the explicit admin override', () => {
    expect(
      hasBusinessInsightAccess(
        insightSubscription({ starts_at: null, expires_at: null }),
        false,
        INSIGHT_NOW,
      ),
    ).toBe(false)
    expect(
      hasBusinessInsightAccess(
        insightSubscription({ expires_at: null }),
        false,
        INSIGHT_NOW,
      ),
    ).toBe(false)
    expect(hasBusinessInsightAccess(null, true, INSIGHT_NOW)).toBe(true)
  })
})
