import { describe, expect, it } from 'vitest'
import { buildGoogleMapsDirectionsUrl, normalizeGoogleMapsUrl } from './map-links'

describe('Google Maps links', () => {
  it('builds directions from valid coordinates', () => {
    expect(buildGoogleMapsDirectionsUrl({ lat: 30.1234, lng: 31.5678 }, 'عنوان بديل')).toBe('https://www.google.com/maps/dir/?api=1&destination=30.1234%2C31.5678')
  })
  it('uses a published address if coordinates are not available', () => {
    const expected = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent('شبين القناطر، القليوبية').replace(/%20/g, '+')
    expect(buildGoogleMapsDirectionsUrl(null, 'شبين القناطر، القليوبية')).toBe(expected)
  })
  it('returns null when no safe destination exists', () => {
    expect(buildGoogleMapsDirectionsUrl(null, ' ')).toBeNull()
    expect(buildGoogleMapsDirectionsUrl({ lat: 95, lng: 31 }, null)).toBeNull()
  })
  it('accepts Google Maps URLs and upgrades old HTTP links', () => {
    expect(normalizeGoogleMapsUrl('http://maps.google.com/maps?q=shibin')).toBe('https://maps.google.com/maps?q=shibin')
    expect(normalizeGoogleMapsUrl('https://www.google.com/maps/place/Shibin')).toBe('https://www.google.com/maps/place/Shibin')
    expect(normalizeGoogleMapsUrl('https://maps.app.goo.gl/example')).toBe('https://maps.app.goo.gl/example')
    expect(normalizeGoogleMapsUrl('https://goo.gl/maps/example')).toBe('https://goo.gl/maps/example')
  })
  it('rejects unsafe, non-map, and arbitrary short-link destinations', () => {
    expect(normalizeGoogleMapsUrl('https://attacker.example/map')).toBeNull()
    expect(normalizeGoogleMapsUrl('https://google.com.attacker.example/maps')).toBeNull()
    expect(normalizeGoogleMapsUrl('https://goo.gl/anything')).toBeNull()
    expect(normalizeGoogleMapsUrl('https://google.com/search?q=maps')).toBeNull()
    expect(normalizeGoogleMapsUrl('javascript:alert(1)')).toBeNull()
    expect(normalizeGoogleMapsUrl('https://user:pass@maps.google.com')).toBeNull()
  })
})
