import { describe, expect, it } from 'vitest'
import { getPublishedShare, hasPositivePaidPlanPrice } from './growth-metrics-core'

describe('growth metrics core', () => {
  it('calculates the published share without dividing by zero', () => {
    expect(getPublishedShare(8, 10)).toBe(80)
    expect(getPublishedShare(0, 0)).toBeNull()
    expect(getPublishedShare(2, 0)).toBeNull()
  })

  it('rejects invalid or impossible published-share inputs', () => {
    expect(getPublishedShare(-1, 10)).toBeNull()
    expect(getPublishedShare(11, 10)).toBeNull()
    expect(getPublishedShare(Number.NaN, 10)).toBeNull()
  })

  it('counts a paid plan only when its persisted price is positive', () => {
    expect(hasPositivePaidPlanPrice({ price_egp: 150 })).toBe(true)
    expect(hasPositivePaidPlanPrice([{ price_egp: '300' }])).toBe(true)
    expect(hasPositivePaidPlanPrice({ price_egp: 0 })).toBe(false)
    expect(hasPositivePaidPlanPrice({ price_egp: null })).toBe(false)
    expect(hasPositivePaidPlanPrice(null)).toBe(false)
    expect(hasPositivePaidPlanPrice({ price_egp: 'invalid' })).toBe(false)
  })
})
