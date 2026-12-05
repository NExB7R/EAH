import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushQueue } from './queue'
import { idbDelete, idbGetAll, idbSetStrict, STORES } from './db'

vi.mock('./db', () => ({
  idbGetAll: vi.fn(),
  idbSetStrict: vi.fn(),
  idbDelete: vi.fn(),
  STORES: { pending: 'pending' },
}))

const mockedGetAll = vi.mocked(idbGetAll)
const mockedSetStrict = vi.mocked(idbSetStrict)
const mockedDelete = vi.mocked(idbDelete)

const pendingAction = {
  id: 17,
  ownerUserId: '00000000-0000-4000-8000-000000000001',
  type: 'favorite' as const,
  payload: { businessId: 'business-1', action: 'add' },
  createdAt: 1_765_000_000_000,
  attempts: 0,
}

function setOnline(online: boolean): void {
  vi.stubGlobal('navigator', { onLine: online })
}

function setFailedFetch(): void {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: false,
    status: 503,
    json: vi.fn().mockResolvedValue(null),
  }))
}

describe('flushQueue persistence', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    setOnline(true)
    setFailedFetch()
    mockedGetAll.mockResolvedValue([pendingAction])
    mockedSetStrict.mockResolvedValue()
    mockedDelete.mockResolvedValue()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('persists retry attempts with the strict IndexedDB writer', async () => {
    await expect(flushQueue()).resolves.toEqual({
      flushed: 0,
      failed: 1,
      discarded: 0,
    })

    expect(mockedSetStrict).toHaveBeenCalledWith(STORES.pending, {
      ...pendingAction,
      attempts: 1,
    })
    expect(mockedDelete).not.toHaveBeenCalled()
  })

  it('keeps the action pending when persisting a retry fails', async () => {
    mockedSetStrict.mockRejectedValueOnce(new Error('IndexedDB write failed'))

    await expect(flushQueue()).resolves.toEqual({
      flushed: 0,
      failed: 1,
      discarded: 0,
    })

    expect(mockedDelete).not.toHaveBeenCalled()
  })

  it('deletes an action after the fifth failed attempt without attempting another write', async () => {
    mockedGetAll.mockResolvedValue([{ ...pendingAction, attempts: 4 }])

    await expect(flushQueue()).resolves.toEqual({
      flushed: 0,
      failed: 1,
      discarded: 0,
    })

    expect(mockedDelete).toHaveBeenCalledWith(STORES.pending, pendingAction.id)
    expect(mockedSetStrict).not.toHaveBeenCalled()
  })
})
