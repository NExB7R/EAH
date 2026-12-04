export type MapCoordinates = {
  lat: number
  lng: number
}

/**
 * Build a public OpenStreetMap URL from coordinates.
 * Returns null for incomplete or out-of-range coordinates.
 */
export function buildOpenStreetMapUrl(
  coordinates: MapCoordinates | null | undefined,
): string | null {
  if (!coordinates) return null

  const { lat, lng } = coordinates
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return null
  }

  const url = new URL('https://www.openstreetmap.org/')
  url.searchParams.set('mlat', String(lat))
  url.searchParams.set('mlon', String(lng))
  url.hash = `map=17/${lat}/${lng}`
  return url.toString()
}
