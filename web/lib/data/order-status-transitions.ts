/**
 * Valid state transitions for a merchant-managed order.
 * Terminal states cannot be reopened through the merchant action.
 */
export const MERCHANT_ORDER_STATUS_TRANSITIONS = {
  sent: ['seen', 'accepted', 'rejected', 'cancelled'],
  seen: ['accepted', 'rejected', 'cancelled'],
  accepted: ['preparing', 'cancelled'],
  preparing: ['on_way', 'cancelled'],
  on_way: ['delivered', 'cancelled'],
  delivered: [],
  rejected: [],
  cancelled: [],
} as const

export function canTransitionMerchantOrderStatus(
  currentStatus: string,
  nextStatus: string,
): boolean {
  const allowed = MERCHANT_ORDER_STATUS_TRANSITIONS[
    currentStatus as keyof typeof MERCHANT_ORDER_STATUS_TRANSITIONS
  ] as readonly string[] | undefined

  return allowed?.includes(nextStatus) ?? false
}
