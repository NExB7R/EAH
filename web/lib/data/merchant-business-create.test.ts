import { describe, expect, it } from 'vitest'
import {
  buildMerchantPrimaryBranch,
  buildMerchantPrimaryLocation,
} from './merchant-business-create'

const baseInput = {
  businessId: '6e2a7a7e-2f2e-48de-9f14-a8eeb243d2c0',
  name: 'مخبز البلد',
  area: 'شبين القناطر',
  addressText: 'شارع الجمهورية',
  latitude: null,
  longitude: null,
}

describe('buildMerchantPrimaryBranch', () => {
  it('creates one active primary branch with default hours for every new merchant activity', () => {
    expect(buildMerchantPrimaryBranch(baseInput)).toEqual({
      business_id: baseInput.businessId,
      name: baseInput.name,
      area: baseInput.area,
      address_text: baseInput.addressText,
      latitude: null,
      longitude: null,
      phone: null,
      whatsapp: null,
      is_primary: true,
      is_active: true,
      sort_order: 0,
      working_hours: {},
    })
  })

  it('keeps submitted coordinates on the primary branch', () => {
    expect(
      buildMerchantPrimaryBranch({
        ...baseInput,
        latitude: 30.123456,
        longitude: 31.123456,
      }),
    ).toMatchObject({ latitude: 30.123456, longitude: 31.123456 })
  })
})

describe('buildMerchantPrimaryLocation', () => {
  it('does not create a canonical location when coordinates were not supplied', () => {
    expect(buildMerchantPrimaryLocation(baseInput)).toBeNull()
  })

  it('creates the canonical public location when both coordinates are supplied', () => {
    expect(
      buildMerchantPrimaryLocation({
        ...baseInput,
        latitude: 30.123456,
        longitude: 31.123456,
      }),
    ).toEqual({
      business_id: baseInput.businessId,
      latitude: 30.123456,
      longitude: 31.123456,
      address_text: baseInput.addressText,
      is_primary: true,
    })
  })
})
