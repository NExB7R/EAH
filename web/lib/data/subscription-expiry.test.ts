import { describe, expect, it } from 'vitest'
import { getSubscriptionExpiryState } from './subscription-expiry'

const NOW = Date.parse('2026-12-05T12:00:00.000Z')

describe('getSubscriptionExpiryState', () => {
  it('keeps an active Basic subscription without expiry permanently active', () => {
    expect(
      getSubscriptionExpiryState(
        { status: 'active', isTrial: false, planCode: 'basic', expiresAt: null },
        NOW,
      ),
    ).toEqual({ isExpired: false, isPermanentBasic: true, daysLeft: null })
  })

  it('fails closed when a paid or trial subscription has no expiry', () => {
    expect(
      getSubscriptionExpiryState(
        { status: 'active', isTrial: false, planCode: 'featured_monthly', expiresAt: null },
        NOW,
      ),
    ).toEqual({ isExpired: true, isPermanentBasic: false, daysLeft: 0 })
    expect(
      getSubscriptionExpiryState(
        { status: 'trial', isTrial: true, planCode: 'featured_monthly', expiresAt: null },
        NOW,
      ),
    ).toEqual({ isExpired: true, isPermanentBasic: false, daysLeft: 0 })
  })

  it('fails closed on invalid or elapsed expiry timestamps', () => {
    expect(
      getSubscriptionExpiryState(
        { status: 'active', isTrial: false, planCode: 'featured_monthly', expiresAt: 'not-a-date' },
        NOW,
      ).isExpired,
    ).toBe(true)
    expect(
      getSubscriptionExpiryState(
        { status: 'active', isTrial: false, planCode: 'featured_monthly', expiresAt: '2026-12-05T11:59:59.000Z' },
        NOW,
      ).isExpired,
    ).toBe(true)
  })

  it('calculates remaining days for a valid active subscription', () => {
    expect(
      getSubscriptionExpiryState(
        { status: 'trial', isTrial: true, planCode: 'featured_monthly', expiresAt: '2026-12-08T12:00:00.000Z' },
        NOW,
      ),
    ).toEqual({ isExpired: false, isPermanentBasic: false, daysLeft: 3 })
  })

  it('fails closed when status and is_trial disagree', () => {
    expect(
      getSubscriptionExpiryState(
        { status: 'active', isTrial: true, planCode: 'basic', expiresAt: null },
        NOW,
      ),
    ).toEqual({ isExpired: true, isPermanentBasic: false, daysLeft: 0 })
    expect(
      getSubscriptionExpiryState(
        { status: 'trial', isTrial: false, planCode: 'featured_monthly', expiresAt: '2026-12-08T12:00:00.000Z' },
        NOW,
      ),
    ).toEqual({ isExpired: true, isPermanentBasic: false, daysLeft: 0 })
  })

  it('does not treat pending requests or non-active rows as current entitlements', () => {
    expect(
      getSubscriptionExpiryState(
        { status: 'pending', isTrial: false, planCode: 'featured_monthly', expiresAt: null },
        NOW,
      ),
    ).toEqual({ isExpired: false, isPermanentBasic: false, daysLeft: null })
    expect(
      getSubscriptionExpiryState(
        { status: 'expired', isTrial: false, planCode: 'basic', expiresAt: null },
        NOW,
      ),
    ).toEqual({ isExpired: false, isPermanentBasic: false, daysLeft: null })
  })
})
