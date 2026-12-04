import { describe, expect, it } from 'vitest'
import { getPlanRetention } from './retention'

describe('report retention follows active plan catalogue', () => {
  it('uses the basic retention for missing, free, and trial plans', () => {
    expect(getPlanRetention(null)).toEqual({
      planCode: 'basic',
      totalLimit: 3,
      completeLimit: 3,
    })
    expect(
      getPlanRetention({
        code: 'basic',
        price_egp: 0,
        duration_days: 3650,
        features: ['basic_listing', 'full_stats'],
      }),
    ).toEqual({ planCode: 'basic', totalLimit: 3, completeLimit: 3 })
    expect(
      getPlanRetention({
        code: 'pro_12m',
        price_egp: 2880,
        duration_days: 365,
        features: ['full_stats'],
        is_trial: true,
      }),
    ).toEqual({ planCode: 'basic', totalLimit: 3, completeLimit: 3 })
  })

  it('preserves annual report retention for paid listing plans without full statistics', () => {
    expect(
      getPlanRetention({
        code: 'featured_12m',
        price_egp: 1440,
        duration_days: 365,
        features: ['featured_badge', 'offers_gallery'],
      }),
    ).toEqual({ planCode: 'featured_12m', totalLimit: 24, completeLimit: 12 })
  })

  it('preserves twelve reports for paid 90/180-day listing plans', () => {
    for (const duration_days of [90, 180]) {
      expect(
        getPlanRetention({
          code: 'featured_term',
          price_egp: 800,
          duration_days,
          features: ['featured_badge', 'offers_gallery'],
        }),
      ).toEqual({ planCode: 'featured_term', totalLimit: 12, completeLimit: 12 })
    }
  })

  it('keeps six complete reports for one-month full-statistics plans', () => {
    expect(
      getPlanRetention({
        code: 'pro_1m',
        price_egp: 300,
        duration_days: 30,
        features: ['full_stats', 'featured_home'],
      }),
    ).toEqual({ planCode: 'pro_1m', totalLimit: 6, completeLimit: 6 })
  })

  it('keeps twelve complete reports for 90/180-day full-statistics plans', () => {
    for (const duration_days of [90, 180]) {
      expect(
        getPlanRetention({
          code: 'business_term',
          price_egp: 1425,
          duration_days,
          features: ['full_stats', 'dedicated_support'],
        }),
      ).toEqual({ planCode: 'business_term', totalLimit: 12, completeLimit: 12 })
    }
  })

  it('keeps 24 reports with twelve full reports for annual full-statistics plans', () => {
    expect(
      getPlanRetention({
        code: 'business_12m',
        price_egp: 4800,
        duration_days: 365,
        features: ['full_stats', 'dedicated_support'],
      }),
    ).toEqual({ planCode: 'business_12m', totalLimit: 24, completeLimit: 12 })
  })

  it('fails closed for invalid or zero prices', () => {
    expect(
      getPlanRetention({
        code: 'invalid',
        price_egp: 'not-a-price',
        duration_days: 365,
        features: ['full_stats'],
      }),
    ).toEqual({ planCode: 'basic', totalLimit: 3, completeLimit: 3 })
  })
})
