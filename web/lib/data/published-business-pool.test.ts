import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  getPublishedBusinessLimit,
  isEligiblePublicBusinessReference,
  isQaFixtureBusinessSlug,
  isQaFixtureBusinessRelation,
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

  it('recognizes legacy visual demos and current/legacy QA fixture slug prefixes', () => {
    expect(isQaFixtureBusinessSlug('demo-featured-restaurant')).toBe(true)
    expect(isQaFixtureBusinessSlug('DEMO-new-pharmacy')).toBe(true)
    expect(isQaFixtureBusinessSlug('qa-test-restaurant-01')).toBe(true)
    expect(isQaFixtureBusinessSlug('QA-TEST-restaurant-01')).toBe(true)
    expect(isQaFixtureBusinessSlug('eah-qa-test-restaurant-01')).toBe(true)
    expect(isQaFixtureBusinessSlug('EAH-QA-TEST-restaurant-01')).toBe(true)
    expect(isQaFixtureBusinessSlug('real-restaurant-in-shibin')).toBe(false)
    expect(isQaFixtureBusinessSlug(null)).toBe(false)
  })

  it('recognizes QA offer business joins in object and array relation shapes', () => {
    expect(isQaFixtureBusinessRelation({ slug: 'demo-featured-restaurant' })).toBe(true)
    expect(isQaFixtureBusinessRelation([{ slug: 'eah-qa-test-restaurant-01' }])).toBe(true)
    expect(isQaFixtureBusinessRelation({ slug: 'real-restaurant' })).toBe(false)
    expect(isQaFixtureBusinessRelation([])).toBe(false)
    expect(isQaFixtureBusinessRelation(null)).toBe(false)
  })

  it('keeps QA fixture rows out of public business pools by default', () => {
    const rows = [
      { slug: 'real-restaurant', is_published: true },
      { slug: 'demo-featured-restaurant', is_published: true },
      { slug: 'qa-test-restaurant-01', is_published: true },
      { slug: 'QA-TEST-pharmacy-01', is_published: true },
      { slug: 'eah-qa-test-pharmacy-01', is_published: true },
      { slug: 'draft-business', is_published: false },
    ]

    vi.stubEnv('NODE_ENV', 'test')
    vi.stubEnv('DEMO_BYPASS_QA_FILTER', 'true')
    expect(withoutQaFixtureBusinessRows(rows)).toEqual([rows[0], rows[5]])
    expect(onlyPublicBusinessRows(rows)).toEqual([rows[0]])
  })

  it('shows published QA fixtures only when the local development flag is enabled', () => {
    const rows = [
      { slug: 'real-restaurant', is_published: true },
      { slug: 'demo-featured-restaurant', is_published: true },
      { slug: 'qa-test-restaurant-01', is_published: true },
      { slug: 'draft-business', is_published: false },
    ]

    vi.stubEnv('NODE_ENV', 'development')
    vi.stubEnv('DEMO_BYPASS_QA_FILTER', 'true')
    expect(shouldIncludeQaFixturesInLocalDemo()).toBe(true)
    expect(onlyPublicBusinessRows(rows)).toEqual(rows.slice(0, 3))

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
    expect(
      isEligiblePublicBusinessReference({ slug: 'demo-featured-restaurant', is_published: true }),
    ).toBe(false)

    vi.stubEnv('NODE_ENV', 'development')
    expect(
      isEligiblePublicBusinessReference({ slug: 'qa-test-activity', is_published: true }),
    ).toBe(true)
    expect(
      isEligiblePublicBusinessReference({ slug: 'demo-featured-restaurant', is_published: true }),
    ).toBe(true)
    expect(
      isEligiblePublicBusinessReference({ slug: 'real-activity', is_published: false }),
    ).toBe(false)
    expect(isEligiblePublicBusinessReference(null)).toBe(false)
  })

  it('keeps the existing super-admin preview path and requires an explicit request', () => {
    expect(canPreviewQaHomepage(true, 'super_admin')).toBe(true)
    expect(canPreviewQaHomepage(false, 'super_admin')).toBe(false)
  })

  it('allows signed-in and anonymous visitors only on the exact private main preview host', () => {
    const origin = 'https://main--eah-app.netlify.app'
    const host = 'main--eah-app.netlify.app'

    expect(canPreviewQaHomepage(true, null, origin, host)).toBe(true)
    expect(canPreviewQaHomepage(true, 'customer', origin, host)).toBe(true)
    expect(canPreviewQaHomepage(true, 'merchant', origin, host)).toBe(true)
  })

  it('rejects a mismatched origin, Host, suffix, port, or missing Host', () => {
    const origin = 'https://main--eah-app.netlify.app'
    const host = 'main--eah-app.netlify.app'

    expect(canPreviewQaHomepage(true, null, 'https://eah-app.netlify.app', host)).toBe(false)
    expect(canPreviewQaHomepage(true, null, origin, 'eah-app.netlify.app')).toBe(false)
    expect(canPreviewQaHomepage(true, null, origin, 'main--eah-app.netlify.app.attacker.test')).toBe(false)
    expect(canPreviewQaHomepage(true, null, origin, `${host}:443`)).toBe(false)
    expect(canPreviewQaHomepage(true, null, origin, null)).toBe(false)
    expect(canPreviewQaHomepage(true, null, 'http://main--eah-app.netlify.app', host)).toBe(false)
    expect(canPreviewQaHomepage(true, null, `${origin}/preview`, host)).toBe(false)
  })

  it('allows buyer/merchant QA preview only on an isolated Vercel Preview host', () => {
    const host = 'eah-git-main-private-123.vercel.app'
    const origin = 'https://' + host
    vi.stubEnv('VERCEL_ENV', 'preview')
    vi.stubEnv('VERCEL_URL', host)
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://qtuiklyvlboazwcgyvoz.supabase.co')
    vi.stubEnv('EAH_QA_ALLOWED_PROJECT_REF', 'qtuiklyvlboazwcgyvoz')

    expect(canPreviewQaHomepage(true, 'customer', origin, host)).toBe(true)
    expect(canPreviewQaHomepage(true, 'merchant', origin, host)).toBe(true)
    expect(canPreviewQaHomepage(true, null, origin, host)).toBe(true)
  })

  it('rejects Vercel QA preview when the host or isolated database does not match', () => {
    const host = 'eah-git-main-private-123.vercel.app'
    const origin = 'https://' + host
    vi.stubEnv('VERCEL_ENV', 'preview')
    vi.stubEnv('VERCEL_URL', host)
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://npmpiivmdksdirrumbmt.supabase.co')
    vi.stubEnv('EAH_QA_ALLOWED_PROJECT_REF', 'qtuiklyvlboazwcgyvoz')
    expect(canPreviewQaHomepage(true, 'customer', origin, host)).toBe(false)

    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://qtuiklyvlboazwcgyvoz.supabase.co')
    expect(canPreviewQaHomepage(true, 'customer', origin, 'another-preview.vercel.app')).toBe(false)
    expect(canPreviewQaHomepage(true, 'customer', 'https://eah-sq.vercel.app', host)).toBe(false)
    vi.stubEnv('EAH_QA_ALLOWED_PROJECT_REF', 'abcdefghijklmnopqrst')
    expect(canPreviewQaHomepage(true, 'customer', origin, host)).toBe(false)
  })

  it('keeps the explicit QA opt-in local to development for non-admin visitors', () => {
    vi.stubEnv('NODE_ENV', 'development')
    vi.stubEnv('DEMO_BYPASS_QA_FILTER', 'true')
    expect(canPreviewQaHomepage(true, null)).toBe(true)

    vi.stubEnv('NODE_ENV', 'production')
    expect(canPreviewQaHomepage(true, null)).toBe(false)
  })

  it('returns an empty pool for null database results', () => {
    expect(onlyPublishedBusinessRows(null)).toEqual([])
  })
})
