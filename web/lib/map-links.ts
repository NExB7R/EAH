import { isValidMapCoordinates, type MapCoordinates } from './openstreetmap'

const GOOGLE_MAP_HOSTS = ['google.com', 'google.com.eg', 'goo.gl']

/** Accept only actual Google Maps destinations; arbitrary map URLs are not rendered. */
export function normalizeGoogleMapsUrl(value: string | null | undefined): string | null {
  if (!value?.trim()) return null
  try {
    const url = new URL(value.trim())
    const hostname = url.hostname.toLowerCase()
    const trusted = GOOGLE_MAP_HOSTS.some((host) => hostname === host || hostname.endsWith('.' + host))
    if ((url.protocol !== 'https:' && url.protocol !== 'http:') || !trusted || url.username || url.password) return null
    url.protocol = 'https:'
    return url.toString()
  } catch { return null }
}

/** Prefer exact coordinates; use the published address only when coordinates are absent. */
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
