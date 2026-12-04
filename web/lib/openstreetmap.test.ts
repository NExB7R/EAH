import { describe, expect, it } from 'vitest'
import { buildOpenStreetMapUrl } from './openstreetmap'

describe('buildOpenStreetMapUrl', () => {
  it('builds a shareable OpenStreetMap location from coordinates', () => {
    const result = buildOpenStreetMapUrl({ lat: 30.1234, lng: 31.5678 })

    expect(result).toBe(
      'https://www.openstreetmap.org/?mlat=30.1234&mlon=31.5678#map=17/30.1234/31.5678',
    )
  })

  it('returns null when coordinates are missing', () => {
    expect(buildOpenStreetMapUrl(null)).toBeNull()
    expect(buildOpenStreetMapUrl(undefined)).toBeNull()
  })

  it.each([
    { lat: Number.NaN, lng: 31 },
    { lat: 91, lng: 31 },
    { lat: 30, lng: -181 },
    { lat: 30, lng: Infinity },
  ])('rejects invalid coordinates: %o', (coordinates) => {
    expect(buildOpenStreetMapUrl(coordinates)).toBeNull()
  })
})
