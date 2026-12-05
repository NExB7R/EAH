import { beforeEach, describe, expect, it, vi } from 'vitest'
import { enqueue } from './queue'
import { offlineOrQueue } from './mutations'

vi.mock('./queue', () => ({
  enqueue: vi.fn(),
}))

const mockedEnqueue = vi.mocked(enqueue)

function setOnline(online: boolean): void {
  Object.defineProperty(navigator, 'onLine', {
    configurable: true,
    value: online,
  })
}

describe('offlineOrQueue', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    setOnline(true)
  })

  it('queues a supported mutation while offline without calling the server action', async () => {
    setOnline(false)
    const action = vi.fn().mockResolvedValue({ ok: true })

    await expect(
      offlineOrQueue(action, 'favorite', { businessId: 'business-1', action: 'add' }, '00000000-0000-4000-8000-000000000001'),
    ).resolves.toEqual({ ok: true, queued: true })

    expect(action).not.toHaveBeenCalled()
    expect(mockedEnqueue).toHaveBeenCalledWith({
      ownerUserId: '00000000-0000-4000-8000-000000000001',
      type: 'favorite',
      payload: { businessId: 'business-1', action: 'add' },
    })
  })

  it('calls the server action when online without writing to the offline queue', async () => {
    const action = vi.fn().mockResolvedValue({ ok: true })

    await expect(
      offlineOrQueue(action, 'like', { commentId: 'comment-1', action: 'add' }, '00000000-0000-4000-8000-000000000001'),
    ).resolves.toEqual({ ok: true, queued: false })

    expect(action).toHaveBeenCalledOnce()
    expect(mockedEnqueue).not.toHaveBeenCalled()
  })

  it('reports a local persistence failure instead of confirming an unsaved action', async () => {
    setOnline(false)
    mockedEnqueue.mockRejectedValueOnce(new Error('IndexedDB unavailable'))
    const action = vi.fn().mockResolvedValue({ ok: true })

    await expect(
      offlineOrQueue(action, 'favorite', { businessId: 'business-1', action: 'add' }, '00000000-0000-4000-8000-000000000001'),
    ).resolves.toEqual({
      ok: false,
      error: 'تعذر حفظ العملية على الجهاز؛ لم يتم تسجيلها. جرّب مرة أخرى.',
    })

    expect(action).not.toHaveBeenCalled()
  })

  it('preserves server action errors instead of treating them as queued work', async () => {
    const action = vi.fn().mockResolvedValue({ ok: false, error: 'تعذر الحفظ' })

    await expect(
      offlineOrQueue(action, 'follow', { businessId: 'business-1', action: 'add' }, '00000000-0000-4000-8000-000000000001'),
    ).resolves.toEqual({ ok: false, error: 'تعذر الحفظ' })

    expect(mockedEnqueue).not.toHaveBeenCalled()
  })
})
