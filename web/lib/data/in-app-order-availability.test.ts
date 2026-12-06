import { describe, expect, it } from 'vitest'
import {
  isInAppOrderOperational,
  isMerchantOrderOwnerRole,
  toInAppOrderCandidate,
  type InAppOrderSettings,
} from './in-app-order-availability-core'

const activeSettings: InAppOrderSettings = {
  orders_enabled: true,
  deadline_minutes: 10,
  delivery_eta_minutes: 30,
  offline_mode: false,
  offline_until: null,
  suspended_until: null,
}

describe('in-app order availability', () => {
  it('uses the canonical in-app flag instead of the legacy accepts_orders field', () => {
    const databaseRow = {
      id: 'business-id',
      accepts_orders: false,
      accepts_online_orders: true,
      owner_profile_id: 'seller-id',
    }
    const candidate = toInAppOrderCandidate(databaseRow)

    expect(candidate).toEqual({
      id: 'business-id',
      accepts_online_orders: true,
      owner_profile_id: 'seller-id',
    })
    expect(
      isInAppOrderOperational(
        candidate.accepts_online_orders,
        candidate.owner_profile_id,
        'merchant',
        activeSettings,
        0,
      ),
    ).toBe(true)
  })

  it('requires an enabled activity, linked seller, and running settings', () => {
    expect(isInAppOrderOperational(true, 'seller-id', 'merchant', activeSettings, 0)).toBe(true)
    expect(isInAppOrderOperational(false, 'seller-id', 'merchant', activeSettings, 0)).toBe(false)
    expect(isInAppOrderOperational(true, null, 'merchant', activeSettings, 0)).toBe(false)
    expect(isInAppOrderOperational(true, 'seller-id', 'merchant', null, 0)).toBe(false)
  })

  it('fails closed when orders are disabled or timing settings are invalid', () => {
    expect(
      isInAppOrderOperational(true, 'seller-id', 'merchant', { ...activeSettings, orders_enabled: false }, 0),
    ).toBe(false)
    expect(
      isInAppOrderOperational(
        true,
        'seller-id',
        'merchant',
        { ...activeSettings, delivery_eta_minutes: null },
        0,
      ),
    ).toBe(false)
    expect(
      isInAppOrderOperational(true, 'seller-id', 'merchant', { ...activeSettings, deadline_minutes: 0 }, 0),
    ).toBe(false)
  })

  it('fails closed for active or malformed offline/suspension windows', () => {
    expect(
      isInAppOrderOperational(
        true,
        'seller-id',
        'merchant',
        { ...activeSettings, offline_mode: true, offline_until: null },
        1000,
      ),
    ).toBe(false)
    expect(
      isInAppOrderOperational(
        true,
        'seller-id',
        'merchant',
        { ...activeSettings, offline_mode: true, offline_until: 'not-a-date' },
        1000,
      ),
    ).toBe(false)
    expect(
      isInAppOrderOperational(
        true,
        'seller-id',
        'merchant',
        { ...activeSettings, suspended_until: new Date(2000).toISOString() },
        1000,
      ),
    ).toBe(false)
    expect(
      isInAppOrderOperational(
        true,
        'seller-id',
        'merchant',
        { ...activeSettings, offline_mode: true, offline_until: new Date(500).toISOString() },
        1000,
      ),
    ).toBe(true)
  })
  it('requires the stored merchant role independently from ownership', () => {
    expect(isMerchantOrderOwnerRole('merchant')).toBe(true)
    expect(isMerchantOrderOwnerRole('customer')).toBe(false)
    expect(isMerchantOrderOwnerRole('super_admin')).toBe(false)
    expect(isMerchantOrderOwnerRole(null)).toBe(false)
    expect(isInAppOrderOperational(true, 'seller-id', 'customer', activeSettings, 0)).toBe(false)
    expect(isInAppOrderOperational(true, 'seller-id', null, activeSettings, 0)).toBe(false)
  })

})