import { describe, expect, it } from 'vitest'
import { averageReviewScore, getReviewDimensions } from './review-dimensions'

describe('review dimension fallbacks', () => {
  it('uses generic quality dimensions for unclassified activities', () => {
    expect(getReviewDimensions('misc', null).map((dimension) => dimension.key)).toEqual([
      'quality',
      'price',
      'reliability',
      'experience',
    ])
  })

  it('uses grocery dimensions for a market subcategory', () => {
    expect(getReviewDimensions('misc', 'ماركت').map((dimension) => dimension.key)).toEqual([
      'availability',
      'price',
      'cleanliness',
      'service',
    ])
  })

  it('uses the expected dimensions for pharmacies and delivery offices', () => {
    expect(getReviewDimensions('pharmacy', null).map((dimension) => dimension.key)).toContain('availability')
    expect(getReviewDimensions('delivery_office', null).map((dimension) => dimension.key)).toContain('reliability')
  })
})


describe('review score projection', () => {
  it('averages valid JSONB dimension values and rounds to the nearest star', () => {
    expect(averageReviewScore({ taste: 4, speed: 5, service: 3 })).toBe(4)
    expect(averageReviewScore({ quality: 4.5, price: 3 })).toBe(4)
  })

  it('ignores invalid, out-of-range and non-numeric dimension values', () => {
    expect(averageReviewScore({ taste: 5, speed: 0, quality: 6, comment: 'good' })).toBe(5)
    expect(averageReviewScore(null)).toBe(0)
    expect(averageReviewScore('not-json-object')).toBe(0)
    expect(averageReviewScore([5, 4])).toBe(0)
    expect(averageReviewScore({ comment: 'no score' })).toBe(0)
  })
})
