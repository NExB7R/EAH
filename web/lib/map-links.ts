import { isValidMapCoordinates, type MapCoordinates } from './openstreetmap'

const GOOGLE_DOMAINS = ['google.com', 'google.com.eg']

/** Accept only recognizable Google Maps links; never trust arbitrary goo.gl short links. */
export function normalizeGoogleMapsUrl(value: string | null | undefined): string | null {
  if (!value?.trim()) return null
  try {
    const url = new URL(value.trim())
    const hostname = url.hostname.toLowerCase()
    const googleDomain = GOOGLE_DOMAINS.find((domain) => hostname === domain || hostname.endsWith('.' + domain))
    const isMapsSubdomain = Boolean(googleDomain && hostname.startsWith('maps.'))
    const isMapsPath = Boolean(googleDomain && (hostname === googleDomain || hostname === 'www.' + googleDomain) && url.pathname.startsWith('/maps'))
    const isMapsShortLink = hostname === 'goo.gl' && /^\/maps(?:\/|$)/.test(url.pathname)
    const isAppMapsShortLink = hostname === 'maps.app.goo.gl'
    if ((url.protocol !== 'https:' && url.protocol !== 'http:') || !(isMapsSubdomain || isMapsPath || isMapsShortLink || isAppMapsShortLink) || url.username || url.password) return null
    url.protocol = 'https:'
    return url.toString()
  } catch { return null }
}

/** Prefer exact coordinates; use a published address only when coordinates are absent. */
export function buildGoogleMapsDirectionsUrl(coordinates: MapCoordinates | null | undefined, address: string | null | undefined): string | null {
  const destination = isValidMapCoordinates(coordinates)
    ? String(coordinates.lat) + ',' + String(coordinates.lng)
    : address?.trim()
  if (!destination) return null
  const url = new URL('https://www.google.com/maps/dir/')
  url.searchParams.set('api', '1')
  url.searchParams.set('destination', destination)
  return url.toString()
}
