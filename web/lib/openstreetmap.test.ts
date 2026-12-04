import { describe, expect, it } from 'vitest'
import {
  buildOpenStreetMapEmbedUrl,
  buildOpenStreetMapUrl,
  isValidMapCoordinates,
} from './openstreetmap'

describe('OpenStreetMap location links', () => {
  it('builds a shareable OpenStreetMap location from coordinates', () => {
    const result = buildOpenStreetMapUrl({ lat: 30.1234, lng: 31.5678 })

    expect(result).toBe(
      'https://www.openstreetmap.org/?mlat=30.1234&mlon=31.5678#map=17/30.1234/31.5678',
    )
  })

  it('returns null when coordinates are missing', () => {
    expect(buildOpenStreetMapUrl(null)).toBeNull()
    expect(buildOpenStreetMapUrl(undefined)).toBeNull()
    expect(buildOpenStreetMapEmbedUrl(null)).toBeNull()
  })

  it.each([
    { lat: Number.NaN, lng: 31 },
    { lat: 91, lng: 31 },
    { lat: 30, lng: -181 },
    { lat: 30, lng: Infinity },
  ])('rejects invalid coordinates: %o', (coordinates) => {
    expect(isValidMapCoordinates(coordinates)).toBe(false)
    expect(buildOpenStreetMapUrl(coordinates)).toBeNull()
    expect(buildOpenStreetMapEmbedUrl(coordinates)).toBeNull()
  })

  it('builds an attributed-provider embed URL only for valid coordinates', () => {
    const result = buildOpenStreetMapEmbedUrl({ lat: 30.1234, lng: 31.5678 })
    expect(result).toBe(
      'https://www.openstreetmap.org/export/embed.html?bbox=31.5628%2C30.1184%2C31.5728%2C30.1284&layer=mapnik&marker=30.1234%2C31.5678',
    )
  })

  it('rejects coordinates outside the map projection', () => {
    expect(buildOpenStreetMapEmbedUrl({ lat: 89.99, lng: 31 })).toBeNull()
  })

  it('preserves the exact maximum supported latitude in preview bounds', () => {
    const result = buildOpenStreetMapEmbedUrl({ lat: 85.05112878, lng: 0 })
    expect(result).toContain('bbox=-0.005%2C85.04612878%2C0.005%2C85.05112878')
  })
})
