import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  getPublishedBusinessLimit,
  isEligiblePublicBusinessReference,
  isQaFixtureBusinessSlug,
  onlyPublicBusinessRows,
  onlyPublishedBusinessRows,
  shouldIncludeQaFixturesInLocalDemo,
  withoutQaFixtureBusinessRows,
  canPreviewQaHomepage,
} from './published-business-pool'

afterEach(() => {
  vi.unstubAllEnvs()
})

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

    vi.stubEnv('NODE_ENV', 'test')
    vi.stubEnv('DEMO_BYPASS_QA_FILTER', 'true')
    expect(withoutQaFixtureBusinessRows(rows)).toEqual([rows[0], rows[4]])
    expect(onlyPublicBusinessRows(rows)).toEqual([rows[0]])
  })

  it('shows published QA fixtures only when the local development flag is enabled', () => {
    const rows = [
      { slug: 'real-restaurant', is_published: true },
      { slug: 'qa-test-restaurant-01', is_published: true },
      { slug: 'draft-business', is_published: false },
    ]

    vi.stubEnv('NODE_ENV', 'development')
    vi.stubEnv('DEMO_BYPASS_QA_FILTER', 'true')
    expect(shouldIncludeQaFixturesInLocalDemo()).toBe(true)
    expect(onlyPublicBusinessRows(rows)).toEqual(rows.slice(0, 2))

    vi.stubEnv('NODE_ENV', 'production')
    expect(shouldIncludeQaFixturesInLocalDemo()).toBe(false)
    expect(onlyPublicBusinessRows(rows)).toEqual([rows[0]])
  })

  it('validates linked public ad activities, including unpublished and QA references', () => {
    expect(
      isEligiblePublicBusinessReference({ slug: 'real-activity', is_published: true }),
    ).toBe(true)

    vi.stubEnv('NODE_ENV', 'test')
    vi.stubEnv('DEMO_BYPASS_QA_FILTER', 'true')
    expect(
      isEligiblePublicBusinessReference({ slug: 'qa-test-activity', is_published: true }),
    ).toBe(false)

    vi.stubEnv('NODE_ENV', 'development')
    expect(
      isEligiblePublicBusinessReference({ slug: 'qa-test-activity', is_published: true }),
    ).toBe(true)
    expect(
      isEligiblePublicBusinessReference({ slug: 'real-activity', is_published: false }),
    ).toBe(false)
    expect(isEligiblePublicBusinessReference(null)).toBe(false)
  })

  it('keeps QA homepage preview restricted to super-admin when the legacy public flag is set', () => {
    vi.stubEnv('NEXT_PUBLIC_PREVIEW_MODE', '1')

    expect(canPreviewQaHomepage(true, 'super_admin')).toBe(true)
    expect(canPreviewQaHomepage(false, 'super_admin')).toBe(false)
    expect(canPreviewQaHomepage(true, 'customer')).toBe(false)
    expect(canPreviewQaHomepage(true, 'merchant')).toBe(false)
    expect(canPreviewQaHomepage(true, null)).toBe(false)
  })

  it('returns an empty pool for null database results', () => {
    expect(onlyPublishedBusinessRows(null)).toEqual([])
  })
})
