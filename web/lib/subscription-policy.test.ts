import { describe, expect, it } from 'vitest'
import { canStartSellerTrial, getSellerTrialDisplayDays, isMissingSellerTrialRpc, isPendingSubscriptionRequestConflict } from './subscription-policy'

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

  it('allows no current plan or the active zero-price Basic plan only', () => {
    expect(canStartSellerTrial(eligible)).toBe(true)
    expect(canStartSellerTrial({
      ...eligible,
      currentSubscription: { status: 'active', planCode: 'basic', planPriceEgp: '0.00' },
    })).toBe(true)
    expect(canStartSellerTrial({
      ...eligible,
      currentSubscription: { status: 'active', planCode: 'other_free_plan', planPriceEgp: '0.00' },
    })).toBe(false)
    expect(canStartSellerTrial({
      ...eligible,
      currentSubscription: { status: 'active', planCode: 'featured_monthly', planPriceEgp: '150.00' },
    })).toBe(false)
    expect(canStartSellerTrial({
      ...eligible,
      currentSubscription: { status: 'trial', planCode: 'featured_monthly', planPriceEgp: '150.00' },
    })).toBe(false)
  })

  it('fails closed for invalid or unknown subscription prices', () => {
    expect(canStartSellerTrial({
      ...eligible,
      currentSubscription: { status: 'active', planCode: 'basic', planPriceEgp: 'not-a-price' },
    })).toBe(false)
    expect(canStartSellerTrial({
      ...eligible,
      currentSubscription: { status: 'active', planCode: 'basic', planPriceEgp: null },
    })).toBe(false)
  })
})


describe('isPendingSubscriptionRequestConflict', () => {
  it('recognizes the one-pending-request database index conflict', () => {
    expect(
      isPendingSubscriptionRequestConflict({
        code: '23505',
        message:
          'duplicate key value violates unique constraint "business_subscriptions_one_pending_idx"',
      }),
    ).toBe(true)
  })

  it('does not misclassify unrelated conflicts or database errors', () => {
    expect(
      isPendingSubscriptionRequestConflict({
        code: '23505',
        message: 'duplicate key value violates unique constraint "some_other_idx"',
      }),
    ).toBe(false)
    expect(isPendingSubscriptionRequestConflict({ code: '23503', message: 'foreign key violation' })).toBe(
      false,
    )
    expect(isPendingSubscriptionRequestConflict({ code: null, message: null })).toBe(false)
  })
})

describe('isMissingSellerTrialRpc', () => {
  it('recognizes PostgREST and PostgreSQL missing-function errors', () => {
    expect(isMissingSellerTrialRpc({ code: 'PGRST202', message: 'Function not found in schema cache' })).toBe(true)
    expect(isMissingSellerTrialRpc({ code: '42883', message: 'undefined function' })).toBe(true)
  })

  it('recognizes schema-cache messages that name start_business_trial', () => {
    expect(
      isMissingSellerTrialRpc({
        code: 'PGRST204',
        message: 'Could not find public.start_business_trial in the schema cache',
      }),
    ).toBe(true)
    expect(
      isMissingSellerTrialRpc({
        code: 'XX000',
        message: 'public.start_business_trial does not exist',
      }),
    ).toBe(true)
  })

  it('does not misclassify unique conflicts or unrelated failures', () => {
    expect(isMissingSellerTrialRpc({ code: '23505', message: 'duplicate key value violates unique constraint' })).toBe(false)
    expect(isMissingSellerTrialRpc({ code: '57014', message: 'statement timeout' })).toBe(false)
    expect(isMissingSellerTrialRpc({ code: 'PGRST204', message: 'schema cache miss for another function' })).toBe(false)
    expect(isMissingSellerTrialRpc({ message: 'network connection failed' })).toBe(false)
  })
})


describe('getSellerTrialDisplayDays', () => {
  const plan = {
    isActive: true,
    priceEgp: '150.00',
    trialDays: 30,
  }

  it('advertises the persisted duration only when the atomic runtime and incremental features are ready', () => {
    expect(getSellerTrialDisplayDays(true, plan, true, true)).toBe(30)
    expect(getSellerTrialDisplayDays(false, plan, true, true)).toBe(0)
    expect(getSellerTrialDisplayDays(true, plan, true, false)).toBe(0)
    expect(getSellerTrialDisplayDays(true, plan, false, true)).toBe(0)
  })

  it('fails closed for inactive, free, or invalid trial plans', () => {
    expect(getSellerTrialDisplayDays(true, { ...plan, isActive: false }, true, true)).toBe(0)
    expect(getSellerTrialDisplayDays(true, { ...plan, priceEgp: 0 }, true, true)).toBe(0)
    expect(getSellerTrialDisplayDays(true, { ...plan, trialDays: 0 }, true, true)).toBe(0)
    expect(getSellerTrialDisplayDays(true, { ...plan, trialDays: 366 }, true, true)).toBe(0)
    expect(getSellerTrialDisplayDays(true, null, true, true)).toBe(0)
  })
})
