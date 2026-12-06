/** One-time seller trial policy shared by server actions and presentation. */
export const SELLER_TRIAL_PLAN_CODE = 'featured_monthly' as const

export type SellerTrialRpcError = {
  code?: string | null
  message?: string | null
}

/** Recognize only the database guard for one pending request per business. */
export function isPendingSubscriptionRequestConflict(error: SellerTrialRpcError): boolean {
  return (
    error.code === '23505' &&
    (error.message ?? '').includes('business_subscriptions_one_pending_idx')
  )
}

/** Detect only the missing start_business_trial RPC / migration case. */
export function isMissingSellerTrialRpc(error: SellerTrialRpcError): boolean {
  const message = (error.message ?? '').toLowerCase()
  const namesTrialRpc = message.includes('start_business_trial')
  const describesMissingRpc = ['not found', 'does not exist', 'schema cache'].some((marker) =>
    message.includes(marker),
  )

  return error.code === 'PGRST202' || error.code === '42883' || (namesTrialRpc && describesMissingRpc)
}


export type SellerTrialEligibilityInput = {
  isPublished: boolean
  ownerProfileId: string | null
  trialUsed: boolean
  hasPendingRequest: boolean
  currentSubscription: {
    status: string
    planCode: string | null
    planPriceEgp: number | string | null
  } | null
}

/**
 * Trial access depends on a published activity with a linked merchant owner.
 * The creation source is deliberately irrelevant: an admin-created activity
 * becomes eligible once it is linked to a real merchant account.
 */
export function canStartSellerTrial(input: SellerTrialEligibilityInput): boolean {
  if (
    !input.isPublished ||
    !input.ownerProfileId ||
    input.trialUsed ||
    input.hasPendingRequest
  ) {
    return false
  }

  if (input.currentSubscription === null) return true

  const { status, planCode, planPriceEgp } = input.currentSubscription
  if (status !== 'active' || planCode !== 'basic' || planPriceEgp === null) return false

  const price = Number(planPriceEgp)
  return Number.isFinite(price) && price === 0
}

export type SellerTrialDisplayPlan = {
  isActive: boolean
  priceEgp: number | string | null
  trialDays: number
}

/** Public pricing must not advertise a trial before its atomic DB runtime is ready. */
export function getSellerTrialDisplayDays(
  runtimeReady: boolean,
  plan: SellerTrialDisplayPlan | null,
  hasOffersGallery: boolean,
  hasIncrementalFeatures: boolean,
): number {
  if (
    !runtimeReady ||
    !plan ||
    !plan.isActive ||
    !hasOffersGallery ||
    !hasIncrementalFeatures
  ) {
    return 0
  }

  const price = Number(plan.priceEgp)
  if (
    !Number.isFinite(price) ||
    price <= 0 ||
    !Number.isInteger(plan.trialDays) ||
    plan.trialDays < 1 ||
    plan.trialDays > 365
  ) {
    return 0
  }

  return plan.trialDays
}
