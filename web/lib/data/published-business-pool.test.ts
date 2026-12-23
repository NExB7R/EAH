import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  canPreviewQaHomepage,
  getPublishedBusinessLimit,
  isEligiblePublicBusinessReference,
  isQaFixtureBusinessRelation,
  isQaFixtureBusinessSlug,
  onlyPublicBusinessRows,
  onlyPublishedBusinessRows,
  shouldIncludeQaFixturesInLocalDemo,
  withoutQaFixtureBusinessRows,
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

  it('recognizes every retired synthetic activity namespace', () => {
    expect(isQaFixtureBusinessSlug('demo-featured-restaurant')).toBe(true)
    expect(isQaFixtureBusinessSlug('DEMO-new-pharmacy')).toBe(true)
    expect(isQaFixtureBusinessSlug('qa-test-restaurant-01')).toBe(true)
    expect(isQaFixtureBusinessSlug('QA-TEST-restaurant-01')).toBe(true)
    expect(isQaFixtureBusinessSlug('eah-qa-test-restaurant-01')).toBe(true)
    expect(isQaFixtureBusinessSlug('EAH-QA-TEST-restaurant-01')).toBe(true)
    expect(isQaFixtureBusinessSlug('real-restaurant-in-shibin')).toBe(false)
    expect(isQaFixtureBusinessSlug(null)).toBe(false)
  })

  it('recognizes synthetic activities through object and array relation shapes', () => {
    expect(isQaFixtureBusinessRelation({ slug: 'demo-featured-restaurant' })).toBe(true)
    expect(isQaFixtureBusinessRelation([{ slug: 'eah-qa-test-restaurant-01' }])).toBe(true)
    expect(isQaFixtureBusinessRelation({ slug: 'real-restaurant' })).toBe(false)
    expect(isQaFixtureBusinessRelation([])).toBe(false)
    expect(isQaFixtureBusinessRelation(null)).toBe(false)
  })

  it('excludes synthetic activities even if the retired local bypass variable is set', () => {
    const rows = [
      { slug: 'real-restaurant', is_published: true },
      { slug: 'demo-featured-restaurant', is_published: true },
      { slug: 'qa-test-restaurant-01', is_published: true },
      { slug: 'QA-TEST-pharmacy-01', is_published: true },
      { slug: 'eah-qa-test-pharmacy-01', is_published: true },
      { slug: 'draft-business', is_published: false },
    ]

    vi.stubEnv('NODE_ENV', 'development')
    vi.stubEnv('DEMO_BYPASS_QA_FILTER', 'true')

    expect(shouldIncludeQaFixturesInLocalDemo()).toBe(false)
    expect(withoutQaFixtureBusinessRows(rows)).toEqual([rows[0], rows[5]])
    expect(onlyPublicBusinessRows(rows)).toEqual([rows[0]])
  })

  it('rejects synthetic and unpublished business references in every environment', () => {
    expect(isEligiblePublicBusinessReference({ slug: 'real-activity', is_published: true })).toBe(true)
    expect(isEligiblePublicBusinessReference({ slug: 'qa-test-activity', is_published: true })).toBe(false)
    expect(isEligiblePublicBusinessReference({ slug: 'demo-featured-restaurant', is_published: true })).toBe(false)
    expect(isEligiblePublicBusinessReference({ slug: 'real-activity', is_published: false })).toBe(false)
    expect(isEligiblePublicBusinessReference(null)).toBe(false)

    vi.stubEnv('NODE_ENV', 'development')
    vi.stubEnv('DEMO_BYPASS_QA_FILTER', 'true')
    expect(isEligiblePublicBusinessReference({ slug: 'qa-test-activity', is_published: true })).toBe(false)
  })

  it('keeps all synthetic-data preview paths closed for admins, visitors and every host', () => {
    expect(canPreviewQaHomepage(true, 'super_admin')).toBe(false)
    expect(canPreviewQaHomepage(false, 'super_admin')).toBe(false)
    expect(canPreviewQaHomepage(true, null, 'https://eah-git-main-eah-74a0.vercel.app', 'eah-git-main-eah-74a0.vercel.app')).toBe(false)
    expect(canPreviewQaHomepage(true, 'customer', 'https://eah-git-main-eah-74a0.vercel.app', 'eah-git-main-eah-74a0.vercel.app')).toBe(false)
    expect(canPreviewQaHomepage(true, 'merchant', 'https://eah-git-main-preview.vercel.app', 'eah-git-main-preview.vercel.app')).toBe(false)
    expect(canPreviewQaHomepage(true, null, 'https://eah-git-main-preview.vercel.app', 'eah-git-main-preview.vercel.app')).toBe(false)
  })

  it('returns an empty pool for null database results', () => {
    expect(onlyPublishedBusinessRows(null)).toEqual([])
    expect(onlyPublicBusinessRows(null)).toEqual([])
  })
})
