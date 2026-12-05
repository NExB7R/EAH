export type SubscriptionExpiryInput = {
  status: string
  isTrial: boolean
  planCode: string | null
  expiresAt: string | null
}

export type SubscriptionExpiryState = {
  isExpired: boolean
  isPermanentBasic: boolean
  daysLeft: number | null
}

/**
 * A null expiry is permanent only for an active Basic subscription.
 * Missing/invalid expiry on paid or trial entitlements fails closed.
 */
export function getSubscriptionExpiryState(
  input: SubscriptionExpiryInput,
  nowMs: number,
): SubscriptionExpiryState {
  const isPending = input.status === 'pending'
  const isValidStatus =
    (input.status === 'active' && !input.isTrial) ||
    (input.status === 'trial' && input.isTrial)
  const isPermanentBasic =
    input.status === 'active' &&
    !input.isTrial &&
    input.planCode === 'basic' &&
    input.expiresAt === null

  if (isPending || (!isValidStatus && input.status !== 'active' && input.status !== 'trial')) {
    return { isExpired: false, isPermanentBasic: false, daysLeft: null }
  }

  if (!isValidStatus) {
    return { isExpired: true, isPermanentBasic: false, daysLeft: 0 }
  }

  if (isPermanentBasic) {
    return { isExpired: false, isPermanentBasic: true, daysLeft: null }
  }

  if (typeof input.expiresAt !== 'string' || !input.expiresAt.trim()) {
    return { isExpired: true, isPermanentBasic: false, daysLeft: 0 }
  }

  const expiresAtMs = Date.parse(input.expiresAt)
  if (!Number.isFinite(expiresAtMs) || expiresAtMs <= nowMs) {
    return { isExpired: true, isPermanentBasic: false, daysLeft: 0 }
  }

  return {
    isExpired: false,
    isPermanentBasic: false,
    daysLeft: Math.max(0, Math.ceil((expiresAtMs - nowMs) / (24 * 60 * 60 * 1000))),
  }
}
