import { describe, expect, it } from 'vitest'
import { phoneSearchResultSchema } from './phone-search'

describe('phoneSearchResultSchema', () => {
  it('strips personal identity and reputation metrics from full-mode results', () => {
    const parsed = phoneSearchResultSchema.parse({
      ok: true,
      found: true,
      viewer: 'user',
      privacy_mode: 'full',
      display_name: 'Test User',
      avatar_url: null,
      phone: null,
      bio: null,
      id: 'internal-profile-id',
      role: 'merchant',
      trust_score: 98,
      trust_tier: 'legend',
      comment_count: 42,
      review_count: 19,
      is_premium: true,
    })

    expect(parsed).toEqual({
      ok: true,
      found: true,
      viewer: 'user',
      privacy_mode: 'full',
      display_name: 'Test User',
      avatar_url: null,
      phone: null,
      bio: null,
    })
  })

  it('keeps public business aggregates while stripping nested owner and trust fields', () => {
    const parsed = phoneSearchResultSchema.parse({
      ok: true,
      found: true,
      viewer: 'user',
      privacy_mode: 'trust_only',
      display_name: null,
      business: {
        name: 'Public Activity',
        slug: 'public-activity',
        type: 'misc',
        is_verified: true,
        rating_avg: 4.5,
        rating_count: 12,
        is_open: true,
        area: 'شبين القناطر',
        owner_profile_id: 'private-owner-id',
        trust_score: 99,
      },
    })

    expect(parsed).toEqual({
      ok: true,
      found: true,
      viewer: 'user',
      privacy_mode: 'trust_only',
      display_name: null,
      business: {
        name: 'Public Activity',
        slug: 'public-activity',
        type: 'misc',
        is_verified: true,
        rating_avg: 4.5,
        rating_count: 12,
        is_open: true,
        area: 'شبين القناطر',
      },
    })
  })

  it('rejects a result with an unsupported viewer role', () => {
    expect(phoneSearchResultSchema.safeParse({
      ok: true,
      found: true,
      viewer: 'guest',
      trust_score: 100,
    }).success).toBe(false)
  })
})
