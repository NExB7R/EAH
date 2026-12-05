import { describe, expect, it } from 'vitest'
import {
  canOfferHealthRepair,
  getBusinessIdsMissingPrimaryBranch,
  isOperationalHealthBusinessSlug,
} from './health-check-utils'

describe('health-check business scope', () => {
  it('excludes historical QA and demo records', () => {
    expect(isOperationalHealthBusinessSlug('qa-test-legacy')).toBe(false)
    expect(isOperationalHealthBusinessSlug('eah-qa-test-legacy')).toBe(false)
    expect(isOperationalHealthBusinessSlug('demo-business')).toBe(false)
    expect(isOperationalHealthBusinessSlug('Shibin-cafe')).toBe(true)
  })

  it('does not mark QA/demo activities for primary-branch repair', () => {
    const businesses = [
      { id: 'live-missing', slug: 'live-cafe' },
      { id: 'live-has', slug: 'live-pharmacy' },
      { id: 'qa-legacy', slug: 'qa-test-cafe' },
      { id: 'qa-current', slug: 'eah-qa-test-cafe' },
      { id: 'demo', slug: 'demo-cafe' },
    ]
    expect(getBusinessIdsMissingPrimaryBranch(businesses, ['live-has'])).toEqual(['live-missing'])
  })

  it('ignores null primary-branch IDs safely', () => {
    expect(getBusinessIdsMissingPrimaryBranch([{ id: 'live', slug: 'live-cafe' }], [null])).toEqual(['live'])
  })

  it('offers repair only when a supported check proves an actionable issue', () => {
    expect(canOfferHealthRepair({ id: 'stale-orders', status: 'warning', fixable: true })).toBe(true)
    expect(canOfferHealthRepair({ id: 'stale-orders', status: 'ok', fixable: true })).toBe(false)
    expect(canOfferHealthRepair({ id: 'stale-orders', status: 'warning', fixable: false })).toBe(false)
    expect(canOfferHealthRepair({ id: 'stale-orders', status: 'warning' })).toBe(false)
    expect(canOfferHealthRepair({ id: 'critical-triggers', status: 'warning', fixable: true })).toBe(false)
  })
})
