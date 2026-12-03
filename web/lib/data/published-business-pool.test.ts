import { describe, expect, it } from 'vitest'
import {
  getPublishedBusinessLimit,
  isEligiblePublicBusinessReference,
  isQaFixtureBusinessSlug,
  onlyPublicBusinessRows,
  onlyPublishedBusinessRows,
  shouldIncludeQaFixturesInLocalDemo,
  withoutQaFixtureBusinessRows,
} from './published-business-pool'

describe('published business discovery pool', () => {
  it('keeps the home/default pool lightweight', () => {
    expect(getPublishedBusinessLimit()).toBe(100)
  })

  it('allows discovery to request up to 500 published activities', () => {
    expect(getPublishedBusinessLimit(500)).toBe(500)
  })

  it('clamps oversized, fractional, and invalid limits safely', () => {
    expect(getPublishedBusinessLimit(900)).toBe(500)
    expect(getPublishedBusinessLimit(25.9)).toBe(25)
    expect(getPublishedBusinessLimit(Number.NaN)).toBe(100)
  })

  it('excludes drafts and malformed publication values from public results', () => {
    const rows = [
      { id: 'published', is_published: true },
      { id: 'draft', is_published: false },
      { id: 'missing', is_published: undefined },
      { id: 'string', is_published: 'true' },
    ]
    expect(onlyPublishedBusinessRows(rows)).toEqual([{ id: 'published', is_published: true }])
  })

  it('recognizes current and legacy QA fixture slug prefixes', () => {
    expect(isQaFixtureBusinessSlug('qa-test-restaurant-01')).toBe(true)
    expect(isQaFixtureBusinessSlug('QA-TEST-restaurant-01')).toBe(true)
    expect(isQaFixtureBusinessSlug('eah-qa-test-restaurant-01')).toBe(true)
    expect(isQaFixtureBusinessSlug('EAH-QA-TEST-restaurant-01')).toBe(true)
    expect(isQaFixtureBusinessSlug('real-restaurant-in-shibin')).toBe(false)
    expect(isQaFixtureBusinessSlug(null)).toBe(false)
  })

  it('keeps QA fixture rows out of public business pools by default', () => {
    const rows = [
      { slug: 'real-restaurant', is_published: true },
      { slug: 'qa-test-restaurant-01', is_published: true },
      { slug: 'QA-TEST-pharmacy-01', is_published: true },
      { slug: 'eah-qa-test-pharmacy-01', is_published: true },
      { slug: 'draft-business', is_published: false },
    ]

    expect(withoutQaFixtureBusinessRows(rows)).toEqual([rows[0], rows[4]])
    expect(onlyPublicBusinessRows(rows, false)).toEqual([rows[0]])
  })

  it('shows published QA fixtures only when an explicit local-development flag is enabled', () => {
    const rows = [
      { slug: 'real-restaurant', is_published: true },
      { slug: 'qa-test-restaurant-01', is_published: true },
      { slug: 'draft-business', is_published: false },
    ]

    expect(shouldIncludeQaFixturesInLocalDemo('development', 'true')).toBe(true)
    expect(onlyPublicBusinessRows(rows, true)).toEqual(rows.slice(0, 2))
    expect(shouldIncludeQaFixturesInLocalDemo('production', 'true')).toBe(false)
    expect(shouldIncludeQaFixturesInLocalDemo('test', 'true')).toBe(false)
    expect(shouldIncludeQaFixturesInLocalDemo('development', 'false')).toBe(false)
  })

  it('validates linked public ad activities, including unpublished and QA references', () => {
    expect(isEligiblePublicBusinessReference({ slug: 'real-activity', is_published: true }, false)).toBe(true)
    expect(isEligiblePublicBusinessReference({ slug: 'qa-test-activity', is_published: true }, false)).toBe(false)
    expect(isEligiblePublicBusinessReference({ slug: 'qa-test-activity', is_published: true }, true)).toBe(true)
    expect(isEligiblePublicBusinessReference({ slug: 'real-activity', is_published: false }, true)).toBe(false)
    expect(isEligiblePublicBusinessReference(null, true)).toBe(false)
  })

  it('returns an empty pool for null database results', () => {
    expect(onlyPublishedBusinessRows(null)).toEqual([])
  })
})
