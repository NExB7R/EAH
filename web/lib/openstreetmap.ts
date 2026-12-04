export type MapCoordinates = {
  lat: number
  lng: number
}

export function isValidMapCoordinates(
  coordinates: MapCoordinates | null | undefined,
): coordinates is MapCoordinates {
  if (!coordinates) return false
  const { lat, lng } = coordinates
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  )
}

/**
 * Build a public OpenStreetMap URL from coordinates.
 * Returns null for incomplete or out-of-range coordinates.
 */
export function buildOpenStreetMapUrl(
  coordinates: MapCoordinates | null | undefined,
): string | null {
  if (!isValidMapCoordinates(coordinates)) return null

  const url = new URL('https://www.openstreetmap.org/')
  url.searchParams.set('mlat', String(coordinates.lat))
  url.searchParams.set('mlon', String(coordinates.lng))
  url.hash = `map=17/${coordinates.lat}/${coordinates.lng}`
  return url.toString()
}

/**
 * Build the lightweight OpenStreetMap website embed URL used only for the
 * admin's manually opened location preview. Invalid coordinates never reach
 * the external map service.
 */
export function buildOpenStreetMapEmbedUrl(
  coordinates: MapCoordinates | null | undefined,
): string | null {
  if (!isValidMapCoordinates(coordinates) || Math.abs(coordinates.lat) > 85.05112878) {
    return null
  }

  const span = 0.005
  const roundCoordinate = (value: number) => Number(value.toFixed(8))
  const minLat = roundCoordinate(Math.max(-85.05112878, coordinates.lat - span))
  const maxLat = roundCoordinate(Math.min(85.05112878, coordinates.lat + span))
  const minLng = roundCoordinate(Math.max(-180, coordinates.lng - span))
  const maxLng = roundCoordinate(Math.min(180, coordinates.lng + span))
  const url = new URL('https://www.openstreetmap.org/export/embed.html')
  url.searchParams.set('bbox', `${minLng},${minLat},${maxLng},${maxLat}`)
  url.searchParams.set('layer', 'mapnik')
  url.searchParams.set('marker', `${coordinates.lat},${coordinates.lng}`)
  return url.toString()
}
