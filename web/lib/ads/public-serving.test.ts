import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  collectEligiblePublicAds,
  filterEligiblePublicAds,
  toPublicActiveAd,
  type PublicAdCandidate,
} from './public-serving'

const publishedBusiness = {
  slug: 'local-store',
  name: 'متجر محلي',
  is_published: true,
}

function candidate(overrides: Partial<PublicAdCandidate> = {}): PublicAdCandidate {
  return {
    id: 'ad-1',
    title: 'عرض الافتتاح',
    image_url: 'https://example.test/ad.jpg',
    link_url: 'https://example.test/offer',
    business_id: null,
    target_business_id: null,
    business: null,
    target_business: null,
    ...overrides,
  }
}

describe('public ad eligibility', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  beforeEach(() => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('DEMO_BYPASS_QA_FILTER', '')
  })

  it('keeps standalone ads that do not reference a business', () => {
    expect(toPublicActiveAd(candidate())).toMatchObject({
      id: 'ad-1',
      title: 'عرض الافتتاح',
      business: null,
    })
  })

  it('rejects an unpublished direct business reference', () => {
    expect(
      toPublicActiveAd(
        candidate({
          business_id: 'business-1',
          business: { ...publishedBusiness, is_published: false },
        }),
      ),
    ).toBeNull()
  })

  it('rejects a QA target reference even when the direct business is public', () => {
    expect(
      toPublicActiveAd(
        candidate({
          business_id: 'business-1',
          business: publishedBusiness,
          target_business_id: 'qa-business',
          target_business: {
            slug: 'qa-test-private-activity',
            name: 'نشاط تجريبي',
            is_published: true,
          },
        }),
      ),
    ).toBeNull()
  })

  it('uses the public target business when both references are eligible', () => {
    expect(
      toPublicActiveAd(
        candidate({
          business_id: 'business-1',
          business: publishedBusiness,
          target_business_id: 'target-1',
          target_business: {
            slug: 'target-store',
            name: 'النشاط المستهدف',
            is_published: true,
          },
        }),
      ),
    ).toMatchObject({ business: { slug: 'target-store', name: 'النشاط المستهدف' } })
  })

  it('normalizes array-shaped relations and skips invalid rows before applying the limit', () => {
    const rows = [
      candidate({
        id: 'invalid',
        business_id: 'qa-1',
        business: [{
          slug: 'qa-test-row',
          name: 'تجريبي',
          is_published: true,
        }],
      }),
      candidate({ id: 'valid-1', business_id: 'business-1', business: [publishedBusiness] }),
      candidate({ id: 'valid-2' }),
    ]

    expect(filterEligiblePublicAds(rows, 2).map((ad) => ad.id)).toEqual(['valid-1', 'valid-2'])
  })

  it('pages past an ineligible first batch to find eligible public ads', async () => {
    const readPage = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true as const,
        data: Array.from({ length: 30 }, (_, index) =>
          candidate({
            id: `qa-${index}`,
            business_id: `qa-business-${index}`,
            business: {
              slug: `qa-test-${index}`,
              name: 'نشاط تجريبي',
              is_published: true,
            },
          }),
        ),
      })
      .mockResolvedValueOnce({
        ok: true as const,
        data: [candidate({ id: 'real-ad' })],
      })

    const result = await collectEligiblePublicAds(readPage, 1)

    expect(result.map((ad) => ad.id)).toEqual(['real-ad'])
    expect(readPage.mock.calls).toEqual([
      [0, 30],
      [30, 30],
    ])
  })

  it('stops safely when a later candidate page cannot be read', async () => {
    const readPage = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true as const,
        data: Array.from({ length: 30 }, (_, index) =>
          candidate({
            id: `qa-${index}`,
            business_id: `qa-business-${index}`,
            business: {
              slug: `qa-test-${index}`,
              name: 'نشاط تجريبي',
              is_published: true,
            },
          }),
        ),
      })
      .mockResolvedValueOnce({ ok: false as const })

    expect(await collectEligiblePublicAds(readPage, 1)).toEqual([])
    expect(readPage).toHaveBeenCalledTimes(2)
  })

  it('returns no rows when a page reader throws', async () => {
    const readPage = vi.fn().mockRejectedValue(new Error('network unavailable'))

    await expect(collectEligiblePublicAds(readPage, 1)).resolves.toEqual([])
  })

  it('returns no rows for an invalid or empty limit', () => {
    expect(filterEligiblePublicAds([candidate()], 0)).toEqual([])
    expect(filterEligiblePublicAds([candidate()], 1.5)).toEqual([])
  })
})
