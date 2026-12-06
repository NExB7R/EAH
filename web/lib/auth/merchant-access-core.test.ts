import { describe, expect, it } from 'vitest'
import { canManageMerchantBusiness } from './merchant-access-core'

describe('canManageMerchantBusiness', () => {
  it('allows a merchant linked to the exact activity owner', () => {
    expect(canManageMerchantBusiness('merchant', 'user-1', 'user-1')).toBe(true)
  })
  it('does not infer merchant privileges from ownership', () => {
    expect(canManageMerchantBusiness('customer', 'user-1', 'user-1')).toBe(false)
    expect(canManageMerchantBusiness('super_admin', 'user-1', 'user-1')).toBe(false)
  })
  it('rejects ownership belonging to another account', () => {
    expect(canManageMerchantBusiness('merchant', 'user-1', 'user-2')).toBe(false)
  })
  it('fails closed when identity or ownership is absent', () => {
    expect(canManageMerchantBusiness('merchant', null, null)).toBe(false)
    expect(canManageMerchantBusiness('merchant', 'user-1', null)).toBe(false)
    expect(canManageMerchantBusiness('merchant', '', '')).toBe(false)
    expect(canManageMerchantBusiness(null, 'user-1', 'user-1')).toBe(false)
  })
})
