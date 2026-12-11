import { describe, expect, it } from 'vitest'
import { buildBusinessJsonLd, normalizeSeoDescription, type BusinessSeoData } from './business-schema'

const business: BusinessSeoData = {
  slug: 'test-restaurant', name: 'مطعم تجريبي', business_type: 'restaurant',
  description: 'وصف قصير', hook: null, area: 'شبين القناطر', city: null,
  address_text: null, cover_image_url: 'https://cdn.example.test/cover.jpg',
  logo_url: null, map_url: null, location: { lat: 30.31, lng: 31.32 },
  rating_avg: 4.5, rating_count: 12,
  working_hours: { mon: { open: '09:00', close: '22:00' }, invalid: { open: '25:00', close: '26:00' } },
}

describe('buildBusinessJsonLd', () => {
  it('emits a specific type and truthful public business data', () => {
    const data = buildBusinessJsonLd(business, [
      { method_type: 'website', value: 'https://example.test/', is_primary: true },
    ])
    expect(data['@type']).toBe('Restaurant')
    expect(data.address).toMatchObject({ addressLocality: 'شبين القناطر', addressCountry: 'EG' })
    expect(data.aggregateRating).toMatchObject({ ratingValue: 4.5, reviewCount: 12 })
    expect(data.sameAs).toEqual(['https://example.test/'])
    expect(data.openingHoursSpecification).toHaveLength(1)
  })

  it('rejects unsafe URLs, invalid coordinates, and untrusted hours', () => {
    const data = buildBusinessJsonLd({
      ...business, business_type: 'pharmacy', map_url: 'javascript:alert(1)',
      cover_image_url: null, location: { lat: 120, lng: 31 },
      rating_avg: 0, rating_count: 0,
      working_hours: { invalid: { open: '25:00', close: '26:00' } },
    }, [])
    expect(data['@type']).toBe('Pharmacy')
    expect(data.hasMap).toBeUndefined()
    expect(data.geo).toBeUndefined()
    expect(data.aggregateRating).toBeUndefined()
    expect(data.openingHoursSpecification).toBeUndefined()
  })
})


describe('normalizeSeoDescription', () => {
  it('collapses real whitespace and trims the final description', () => {
    expect(normalizeSeoDescription('  مطعم   ممتاز\\nفي شبين القناطر  ')).toBe(
      'مطعم ممتاز في شبين القناطر',
    )
  })

  it('limits Unicode text by code point without splitting surrogate pairs', () => {
    expect(normalizeSeoDescription('مطعم 😀 ممتاز', 7)).toBe('مطعم 😀 ')
  })
})
