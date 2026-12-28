import { describe, expect, it } from 'vitest'
import type { Business } from './businesses'
import { toPublicBusiness } from './public-business'

function createBusiness(overrides: Record<string, unknown> = {}): Business {
  return {
    id: 'business-1',
    slug: 'sample-shop',
    name: 'Sample shop',
    business_type: 'misc',
    subcategory: null,
    description: 'Public description',
    hook: 'Public hook',
    area: 'شبين القناطر',
    city: 'القليوبية',
    address_text: 'Main street',
    map_url: null,
    cover_image_url: null,
    logo_url: null,
    is_open: true,
    is_featured: true,
    is_verified: true,
    verified_at: '2026-12-01T10:00:00.000Z',
    is_new_project: true,
    is_opportunity: false,
    opportunity_until: null,
    opportunity_note: null,
    trust_score: 95,
    trust_tier: 'gold',
    velocity_score: 82,
    engagement_score: 91,
    diversity_score: 40,
    successful_orders: 18,
    featured_order: 2,
    featured_until: '2027-01-01T00:00:00.000Z',
    featured_pin: true,
    new_until: '2027-01-01T00:00:00.000Z',
    working_hours: null,
    open_now_override: false,
    accepts_whatsapp_orders: true,
    accepts_orders: true,
    accepts_online_orders: true,
    orders_enabled: true,
    response_time_avg_seconds: 180,
    response_rate: 0.9,
    last_activity_at: '2026-12-24T10:00:00.000Z',
    branches_count: 1,
    offers_count: 2,
    rating_avg: 4.8,
    rating_count: 24,
    location: { lat: 30.3, lng: 31.3 },
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-12-24T10:00:00.000Z',
    ...overrides,
  } as Business
}

const privateFields = [
  'owner_profile_id',
  'verified_at',
  'trust_score',
  'trust_tier',
  'trust_updated_at',
  'velocity_score',
  'engagement_score',
  'diversity_score',
  'featured_order',
  'featured_until',
  'featured_pin',
  'new_until',
  'open_now_override',
  'accepts_online_orders',
  'response_time_avg_seconds',
  'response_rate',
  'last_activity_at',
] as const

describe('toPublicBusiness', () => {
  it('removes owner, trust, ranking, feature-control and response signals', () => {
    const source = createBusiness({
      owner_profile_id: 'private-owner-id',
      trust_updated_at: '2026-12-23T10:00:00.000Z',
    })
    const result = toPublicBusiness(source)

    for (const field of privateFields) expect(result).not.toHaveProperty(field)
    expect(result).toMatchObject({
      id: 'business-1',
      name: 'Sample shop',
      is_open: true,
      is_featured: true,
      is_new_project: true,
      accepts_orders: true,
      successful_orders: 18,
      rating_avg: 4.8,
      rating_count: 24,
    })
  })

  it('returns only the explicit public DTO field allowlist', () => {
    const result = toPublicBusiness(createBusiness())

    expect(Object.keys(result).sort()).toEqual([
      'accepts_orders',
      'accepts_whatsapp_orders',
      'address_text',
      'area',
      'branches_count',
      'business_type',
      'business_type_status',
      'city',
      'cover_image_url',
      'created_at',
      'custom_business_type',
      'description',
      'hook',
      'id',
      'is_featured',
      'is_new_project',
      'is_open',
      'is_opportunity',
      'is_verified',
      'location',
      'logo_url',
      'map_url',
      'name',
      'offers_count',
      'opportunity_note',
      'opportunity_until',
      'orders_enabled',
      'rating_avg',
      'rating_count',
      'slug',
      'subcategory',
      'successful_orders',
      'updated_at',
      'working_hours',
    ].sort())
  })

  it('keeps a custom business label only after approval', () => {
    const pending = toPublicBusiness(createBusiness({
      business_type_status: 'pending',
      custom_business_type: 'مخبز',
    }))
    const rejected = toPublicBusiness(createBusiness({
      business_type_status: 'rejected',
      custom_business_type: 'مخبز',
    }))
    const approved = toPublicBusiness(createBusiness({
      business_type_status: 'approved',
      custom_business_type: 'مخبز',
    }))

    expect(pending.business_type_status).toBeNull()
    expect(pending.custom_business_type).toBeNull()
    expect(rejected.business_type_status).toBeNull()
    expect(rejected.custom_business_type).toBeNull()
    expect(approved.business_type_status).toBe('approved')
    expect(approved.custom_business_type).toBe('مخبز')
  })
 
  it('drops unknown future fields instead of serializing them by default', () => {
    const source = {
      ...createBusiness(),
      future_internal_token: 'must-not-leak',
    } as Business & { future_internal_token: string }

    const result = toPublicBusiness(source)

    expect(result).not.toHaveProperty('future_internal_token')
    expect(result.successful_orders).toBe(18)
  })

  it('does not mutate the server-side source object', () => {
    const source = createBusiness({ owner_profile_id: 'private-owner-id' })
    const before = { ...source }
    toPublicBusiness(source)
    expect(source).toEqual(before)
  })
})
