import { describe, expect, it } from 'vitest'
import { canStartSellerTrial } from './subscription-policy'

const eligible = {
  isPublished: true,
  ownerProfileId: 'merchant-user-1',
  trialUsed: false,
  hasPendingRequest: false,
  currentSubscription: null,
}

describe('canStartSellerTrial', () => {
  it('allows an admin-created activity after a merchant owner is linked', () => {
    // Creation source is not part of the eligibility contract.
    expect(canStartSellerTrial(eligible)).toBe(true)
  })

  it('requires a linked owner and a published activity', () => {
    expect(canStartSellerTrial({ ...eligible, ownerProfileId: null })).toBe(false)
    expect(canStartSellerTrial({ ...eligible, isPublished: false })).toBe(false)
  })

  it('blocks repeat trials and pending subscription requests', () => {
    expect(canStartSellerTrial({ ...eligible, trialUsed: true })).toBe(false)
    expect(canStartSellerTrial({ ...eligible, hasPendingRequest: true })).toBe(false)
  })

  it('allows no current plan or an active free base plan only', () => {
    expect(canStartSellerTrial(eligible)).toBe(true)
    expect(canStartSellerTrial({
      ...eligible,
      currentSubscription: { status: 'active', planPriceEgp: '0.00' },
    })).toBe(true)
    expect(canStartSellerTrial({
      ...eligible,
      currentSubscription: { status: 'active', planPriceEgp: '150.00' },
    })).toBe(false)
    expect(canStartSellerTrial({
      ...eligible,
      currentSubscription: { status: 'trial', planPriceEgp: '150.00' },
    })).toBe(false)
  })

  it('fails closed for invalid or unknown subscription prices', () => {
    expect(canStartSellerTrial({
      ...eligible,
      currentSubscription: { status: 'active', planPriceEgp: 'not-a-price' },
    })).toBe(false)
    expect(canStartSellerTrial({
      ...eligible,
      currentSubscription: { status: 'active', planPriceEgp: null },
    })).toBe(false)
  })
})
