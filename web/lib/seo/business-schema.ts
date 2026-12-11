import type { Business } from '@/lib/data/businesses'
import type { PublicContactMethod } from '@/lib/data/public-contacts'
import { SITE_URL } from '@/lib/site-config'
import { normalizeGoogleMapsUrl } from '@/lib/map-links'

export type BusinessSeoData = Pick<
  Business,
  | 'slug' | 'name' | 'business_type' | 'description' | 'hook'
  | 'area' | 'city' | 'address_text' | 'cover_image_url' | 'logo_url'
  | 'map_url' | 'location' | 'rating_avg' | 'rating_count' | 'working_hours'
>

const TYPES: Record<Business['business_type'], string> = {
  restaurant: 'Restaurant',
  pharmacy: 'Pharmacy',
  delivery_office: 'LocalBusiness',
  misc: 'LocalBusiness',
}
const DAYS: Record<string, string> = {
  sun: 'Sunday', mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday',
  thu: 'Thursday', fri: 'Friday', sat: 'Saturday',
}

function publicUrl(value: string | null): string | null {
  if (!value?.trim()) return null
  try {
    const url = new URL(value.trim())
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null
  } catch {
    return null
  }
}

function text(value: string | null): string | undefined {
  return value?.replace(/\s+/g, ' ').trim() || undefined
}

export function normalizeSeoDescription(value: string, maxLength = 160): string {
  const normalized = value.replace(/\s+/g, ' ').trim()
  const safeLength = Number.isFinite(maxLength) ? Math.max(0, Math.floor(maxLength)) : 160
  return Array.from(normalized).slice(0, safeLength).join('').trimEnd()
}

export function buildBusinessJsonLd(
  business: BusinessSeoData,
  contacts: readonly PublicContactMethod[],
): Record<string, unknown> {
  const url = `${SITE_URL}/businesses/${encodeURIComponent(business.slug)}`
  const address: Record<string, unknown> = { '@type': 'PostalAddress', addressCountry: 'EG' }
  const locality = text(business.area) ?? text(business.city)
  const street = text(business.address_text)
  if (locality) address.addressLocality = locality
  if (street) address.streetAddress = street

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': TYPES[business.business_type],
    '@id': `${url}#business`,
    name: business.name.trim(),
    url,
    address,
  }
  const description = text(business.description) ?? text(business.hook)
  if (description) schema.description = description

  const images = [...new Set([business.cover_image_url, business.logo_url]
    .map(publicUrl).filter((value): value is string => value !== null))]
  if (images.length) schema.image = images
  const sameAs = [...new Set(contacts.map((item) => publicUrl(item.value))
    .filter((value): value is string => value !== null))]
  if (sameAs.length) schema.sameAs = sameAs
  const hasMap = normalizeGoogleMapsUrl(business.map_url)
  if (hasMap) schema.hasMap = hasMap

  const point = business.location
  if (point && Number.isFinite(point.lat) && point.lat >= -90 && point.lat <= 90 &&
      Number.isFinite(point.lng) && point.lng >= -180 && point.lng <= 180) {
    schema.geo = { '@type': 'GeoCoordinates', latitude: point.lat, longitude: point.lng }
  }

  if (Number.isInteger(business.rating_count) && business.rating_count > 0 &&
      Number.isFinite(business.rating_avg) && business.rating_avg >= 1 && business.rating_avg <= 5) {
    schema.aggregateRating = {
      '@type': 'AggregateRating', ratingValue: business.rating_avg,
      reviewCount: business.rating_count, bestRating: 5, worstRating: 1,
    }
  }

  if (business.working_hours && typeof business.working_hours === 'object') {
    const hours = Object.entries(business.working_hours).flatMap(([day, value]) => {
      const name = DAYS[day.toLowerCase()]
      const opens = value?.open?.trim()
      const closes = value?.close?.trim()
      const valid = (time: string | undefined) =>
        Boolean(time && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time))
      return name && valid(opens) && valid(closes)
        ? [{ '@type': 'OpeningHoursSpecification', dayOfWeek: `https://schema.org/${name}`, opens, closes }]
        : []
    })
    if (hours.length) schema.openingHoursSpecification = hours
  }
  return schema
}
