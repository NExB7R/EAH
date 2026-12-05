import { describe, expect, it } from 'vitest'
import { AREAS } from '@/lib/data/area-list'
import { applySchema } from './merchant'

const validApplication = {
  name: 'مخبز البلد',
  business_type: 'restaurant' as const,
  area: AREAS[0]!,
  description: 'مخبز يقدم الخبز والمعجنات الطازجة يوميًا',
  phone: '01012345678',
  phoneNumbers: ['01012345678'],
  whatsappNumbers: [],
  address_text: 'شارع الجمهورية',
  latitude: null,
  longitude: null,
  agree_terms: true as const,
}

describe('merchant apply schema coordinates', () => {
  it('accepts an application without optional map coordinates', () => {
    expect(applySchema.safeParse(validApplication).success).toBe(true)
  })

  it('accepts a complete coordinate pair', () => {
    expect(
      applySchema.safeParse({
        ...validApplication,
        latitude: 30.123456,
        longitude: 31.123456,
      }).success,
    ).toBe(true)
  })

  it('rejects latitude without longitude', () => {
    const result = applySchema.safeParse({
      ...validApplication,
      latitude: 30.123456,
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path[0] === 'longitude')).toBe(true)
    }
  })

  it('rejects longitude without latitude', () => {
    const result = applySchema.safeParse({
      ...validApplication,
      longitude: 31.123456,
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path[0] === 'latitude')).toBe(true)
    }
  })

  it('rejects coordinates outside the supported geographic ranges', () => {
    expect(
      applySchema.safeParse({
        ...validApplication,
        latitude: 91,
        longitude: 31,
      }).success,
    ).toBe(false)
  })
})
