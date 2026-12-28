import { describe, expect, it } from 'vitest'
import { buildOrganizationJsonLd, organizationJsonLd, websiteJsonLd } from './home-metadata'

describe('homepage organization structured data', () => {
  it('describes Shibin El-Qanater within Qalyubia and Egypt', () => {
    expect(organizationJsonLd.areaServed).toMatchObject({
      '@type': 'City',
      name: 'شبين القناطر',
      containedInPlace: {
        '@type': 'AdministrativeArea',
        name: 'القليوبية',
        containedInPlace: { '@type': 'Country', name: 'مصر' },
      },
    })
  })

  it('adds only valid, unique HTTPS official social profiles', () => {
    expect(
      buildOrganizationJsonLd([
        'https://facebook.com/eah',
        'https://instagram.com/eah',
        'javascript:alert(1)',
        'https://scammer.example/eah',
        null,
        'https://facebook.com/eah',
      ]).sameAs,
    ).toEqual(['https://facebook.com/eah', 'https://instagram.com/eah'])
  })

  it('does not emit an empty sameAs list when profiles are not configured', () => {
    expect(buildOrganizationJsonLd()).not.toHaveProperty('sameAs')
    expect(organizationJsonLd).not.toHaveProperty('sameAs')
  })

  it('does not advertise the retired Google sitelinks search box', () => {
    expect(websiteJsonLd).not.toHaveProperty('potentialAction')
  })
})
