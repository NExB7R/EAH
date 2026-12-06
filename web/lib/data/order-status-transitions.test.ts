import { describe, expect, it } from 'vitest'
import { canTransitionMerchantOrderStatus } from './order-status-transitions'

describe('merchant order status transitions', () => {
  it.each([
    ['sent', 'seen'],
    ['sent', 'accepted'],
    ['seen', 'rejected'],
    ['accepted', 'preparing'],
    ['preparing', 'on_way'],
    ['on_way', 'delivered'],
  ])('allows %s → %s', (from, to) => {
    expect(canTransitionMerchantOrderStatus(from, to)).toBe(true)
  })

  it.each([
    ['sent', 'preparing'],
    ['seen', 'delivered'],
    ['accepted', 'seen'],
    ['preparing', 'accepted'],
    ['on_way', 'seen'],
    ['delivered', 'cancelled'],
    ['rejected', 'accepted'],
    ['cancelled', 'accepted'],
    ['unknown', 'accepted'],
  ])('rejects %s → %s', (from, to) => {
    expect(canTransitionMerchantOrderStatus(from, to)).toBe(false)
  })
})
