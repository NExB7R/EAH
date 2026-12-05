/** One-time seller trial policy shared by server actions and presentation. */
export const SELLER_TRIAL_PLAN_CODE = 'featured_monthly' as const
export const SELLER_TRIAL_DAYS = 30

export type SellerTrialRpcError = {
  code?: string | null
  message?: string | null
}

/** Detect only the missing start_business_trial RPC / migration case. */
export function isMissingSellerTrialRpc(error: SellerTrialRpcError): boolean {
  const message = error.message ?? ''
  return (
    error.code === 'PGRST202' ||
    error.code === '42883' ||
    /start_business_trial[\\s\\S]{0,120}(?:not found|does not exist|schema cache)/i.test(message) ||
    /(?:not found|does not exist|schema cache)[\\s\\S]{0,120}start_business_trial/i.test(message)
  )
}
