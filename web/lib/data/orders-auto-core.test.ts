import { beforeEach, describe, expect, it, vi } from 'vitest'
import { expireStaleOrders } from './orders-expire'
import {
  getFeedbackReminderProcessedIds,
  getNewAutoDeliveryReactionIds,
} from './orders-auto-core'

const { createServiceClientMock, createNotificationMock } = vi.hoisted(() => ({
  createServiceClientMock: vi.fn(),
  createNotificationMock: vi.fn(),
}))

vi.mock('server-only', () => ({}))
vi.mock('@/lib/supabase/service', () => ({
  createServiceClient: createServiceClientMock,
}))
vi.mock('@/lib/notifications/server', () => ({
  createNotification: createNotificationMock,
}))

describe('expireStaleOrders', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('does not process stale candidates when a competing request already transitioned them', async () => {
    const candidates = [
      {
        id: 'order-1',
        order_code: 'EAH-1',
        created_at: '2026-12-23T12:00:00.000Z',
        business_id: 'business-1',
      },
    ]
    const candidateQuery = {
      select: vi.fn().mockReturnThis(),
      in: vi.fn().mockReturnThis(),
      lt: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue({ data: candidates, error: null }),
    }
    const updateQuery = {
      update: vi.fn().mockReturnThis(),
      in: vi.fn().mockReturnThis(),
      select: vi.fn().mockResolvedValue({ data: [], error: null }),
    }
    const from = vi.fn().mockReturnValueOnce(candidateQuery).mockReturnValueOnce(updateQuery)
    createServiceClientMock.mockReturnValue({ from })

    await expect(expireStaleOrders()).resolves.toBe(0)

    expect(updateQuery.select).toHaveBeenCalledWith('id')
    expect(from).toHaveBeenCalledTimes(2)
    expect(createNotificationMock).not.toHaveBeenCalled()
  })
})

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
