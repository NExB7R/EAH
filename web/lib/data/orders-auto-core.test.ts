import { describe, expect, it } from 'vitest'
import {
  getFeedbackReminderProcessedIds,
  getNewAutoDeliveryReactionIds,
} from './orders-auto-core'

describe('getNewAutoDeliveryReactionIds', () => {
  it('creates audit rows only for orders actually transitioned by the guarded update', () => {
    expect(getNewAutoDeliveryReactionIds(['updated-1', 'updated-2'], ['old-1'])).toEqual([
      'updated-1',
      'updated-2',
    ])
  })

  it('does not create duplicate reaction rows for already-audited orders', () => {
    expect(getNewAutoDeliveryReactionIds(['one', 'two'], ['one'])).toEqual(['two'])
  })

  it('deduplicates returned IDs and handles an empty update result', () => {
    expect(getNewAutoDeliveryReactionIds(['one', 'one', 'two'], [])).toEqual(['one', 'two'])
    expect(getNewAutoDeliveryReactionIds([], [])).toEqual([])
  })
})

describe('getFeedbackReminderProcessedIds', () => {
  const orders = [
    { id: 'sent', customer_profile_id: 'customer-1' },
    { id: 'failed', customer_profile_id: 'customer-2' },
    { id: 'no-recipient', customer_profile_id: null },
  ]

  it('marks only successful notifications and rows with no recipient as processed', () => {
    expect(getFeedbackReminderProcessedIds(orders, ['sent'])).toEqual([
      'sent',
      'no-recipient',
    ])
  })

  it('deduplicates IDs and leaves failed notifications eligible for retry', () => {
    expect(
      getFeedbackReminderProcessedIds(
        [
          { id: 'sent', customer_profile_id: 'customer-1' },
          { id: 'sent', customer_profile_id: 'customer-1' },
          { id: 'failed', customer_profile_id: 'customer-2' },
        ],
        ['sent', 'sent'],
      ),
    ).toEqual(['sent'])
  })
})
