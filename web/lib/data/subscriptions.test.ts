import { describe, expect, it } from 'vitest'
import { normalizePlanFeatures } from './subscriptions'

describe('normalizePlanFeatures', () => {
  it('keeps basic_stats on the free plan even when older rows omit it', () => {
    expect(normalizePlanFeatures('basic', ['basic_listing', 'public_stats'])).toEqual([
      'basic_listing',
      'public_stats',
      'basic_stats',
    ])
  })

  it('does not duplicate basic_stats on the free plan', () => {
    expect(normalizePlanFeatures('basic', ['basic_stats', 'basic_stats'])).toEqual([
      'basic_stats',
    ])
  })

  it('removes basic_stats and verification from paid plans while preserving actual paid features', () => {
    expect(
      normalizePlanFeatures('featured_monthly', [
        'basic_listing',
        'basic_stats',
        'verified_badge',
        'featured_badge',
        'offers_gallery',
      ]),
    ).toEqual(['basic_listing', 'featured_badge', 'offers_gallery'])
  })

  it('never exposes verification as a feature on any plan', () => {
    expect(normalizePlanFeatures('basic', ['verified_badge'])).toEqual(['basic_stats'])
    expect(normalizePlanFeatures('pro_1m', ['verified_badge'])).toEqual([])
  })

  it('ignores malformed and unknown feature values from persisted JSON', () => {
    expect(normalizePlanFeatures('featured_monthly', ['offers_gallery', 'unknown_feature', 42, null])).toEqual([
      'offers_gallery',
    ])
  })
})
