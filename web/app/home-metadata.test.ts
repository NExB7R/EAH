import { describe, expect, it } from 'vitest'
import { organizationJsonLd } from './home-metadata'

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

  it('does not emit an empty sameAs list for unconfigured social profiles', () => {
    expect(organizationJsonLd).not.toHaveProperty('sameAs')
  })
})
