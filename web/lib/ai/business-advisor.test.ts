import { describe, expect, it } from 'vitest'
import type { BusinessMetrics, ComparisonData } from '@/lib/data/insights'
import { analyzeBusiness } from './business-advisor'

function makeMetrics(overrides: Partial<BusinessMetrics> = {}): BusinessMetrics {
  return {
    periodStart: '2026-11-11T00:00:00.000Z',
    periodEnd: '2026-12-10T00:00:00.000Z',
    days: 30,
    pageViews: 100,
    uniqueVisitors: 60,
    viewsByDay: [],
    ordersTotal: 20,
    ordersConfirmed: 16,
    ordersCancelled: 2,
    ordersPending: 2,
    avgResponseTimeMin: 12,
    ordersByDay: [],
    reviewsTotal: 8,
    reviewsPositive: 7,
    reviewsNeutral: 1,
    reviewsNegative: 0,
    avgRating: 4.5,
    ratingDistribution: { '1': 0, '2': 0, '3': 1, '4': 3, '5': 4 },
    dimensionAverages: {},
    comments: [],
    favoritesCount: 6,
    followsCount: 5,
    isVerified: false,
    hasWhatsapp: false,
    businessType: 'restaurant',
    hasMenu: false,
    mediaCount: 1,
    peakHour: 18,
    peakDay: 'fri',
    hourHistogram: new Array(24).fill(0),
    dayHistogram: {},
    prevPeriod: {
      pageViews: 80,
      ordersTotal: 25,
      reviewsTotal: 8,
      avgRating: 4.1,
    },
    ...overrides,
  }
}

const comparison: ComparisonData = {
  avgRating: 4.2,
  avgPageViews: 0,
  avgOrders: 0,
  totalInCategory: 12,
}

describe('business advisor evidence and metric integrity', () => {
  it('does not invent conversion or trust uplift percentages', () => {
    const result = analyzeBusiness(makeMetrics(), comparison)
    const copy = [
      result.summary,
      ...result.insights.flatMap((insight) => [insight.title, insight.description, insight.action ?? '']),
      ...result.weaknesses,
      ...result.opportunities,
    ].join(' ')

    expect(copy).not.toMatch(/\b(?:90|70|60|40|35|20)%/)
  })

  it('does not imply that a paid subscription grants verification', () => {
    const result = analyzeBusiness(makeMetrics({ isVerified: false }), comparison)
    const verification = result.insights.find((insight) => insight.id === 'not-verified')

    expect(verification?.description).toContain('مستقل عن الاشتراك')
    expect(verification?.action).not.toContain('اشترك')
  })

  it('does not penalize non-restaurant activities for having no menu', () => {
    const withoutMenu = analyzeBusiness(makeMetrics({ businessType: 'pharmacy', hasMenu: false }), null)
    const withMenu = analyzeBusiness(makeMetrics({ businessType: 'pharmacy', hasMenu: true }), null)

    expect(withoutMenu.score).toBe(withMenu.score)
    expect(withoutMenu.opportunities).not.toContain('أضف قائمة الطعام بصور واضحة وأسعار محدثة.')
  })

  it('compares period totals and only reports rating trends with enough samples', () => {
    const result = analyzeBusiness(
      makeMetrics({
        pageViews: 120,
        ordersTotal: 20,
        prevPeriod: {
          pageViews: 100,
          ordersTotal: 25,
          reviewsTotal: 8,
          avgRating: 4.1,
        },
        reviewsTotal: 8,
        avgRating: 4.5,
      }),
      null,
    )

    expect(result.trends).toEqual({
      viewsTrend: 'up',
      ordersTrend: 'down',
      ratingTrend: 'up',
    })
  })

  it('keeps trends flat when the previous period has no baseline', () => {
    const result = analyzeBusiness(
      makeMetrics({
        pageViews: 120,
        ordersTotal: 20,
        prevPeriod: {
          pageViews: 0,
          ordersTotal: 0,
          reviewsTotal: 0,
          avgRating: 0,
        },
        reviewsTotal: 1,
      }),
      null,
    )

    expect(result.trends).toEqual({
      viewsTrend: 'flat',
      ordersTrend: 'flat',
      ratingTrend: 'flat',
    })
  })
})
