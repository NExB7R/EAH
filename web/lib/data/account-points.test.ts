import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { createClient } from '@/lib/supabase/server'
import { getAccountPointsBalance, getAccountPointsLog } from './account-points'

const { createServiceClientMock } = vi.hoisted(() => ({
  createServiceClientMock: vi.fn(),
}))

vi.mock('server-only', () => ({}))
vi.mock('@/lib/supabase/service', () => ({
  createServiceClient: createServiceClientMock,
}))

type ServerClient = Awaited<ReturnType<typeof createClient>>

function setup({
  userId = 'user-1',
  isAnonymous = false,
  authError = null,
  points = 35,
  pointsError = null,
  logRows = [],
  logError = null,
}: {
  userId?: string | null
  isAnonymous?: boolean
  authError?: { message: string } | null
  points?: number | null
  pointsError?: { message: string } | null
  logRows?: Record<string, unknown>[]
  logError?: { message: string } | null
} = {}) {
  const getUser = vi.fn().mockResolvedValue({
    data: {
      user: userId ? { id: userId, is_anonymous: isAnonymous } : null,
    },
    error: authError,
  })
  const rpc = vi.fn().mockResolvedValue({ data: points, error: pointsError })
  const records: { method: string; args: unknown[] }[] = []
  const query: Record<string, unknown> = {}
  for (const method of ['select', 'eq', 'order', 'limit']) {
    query[method] = vi.fn((...args: unknown[]) => {
      records.push({ method, args })
      return query
    })
  }
  query.then = (resolve: (value: unknown) => unknown, reject?: (reason: unknown) => unknown) =>
    Promise.resolve({ data: logRows, error: logError }).then(resolve, reject)
  const from = vi.fn((table: string) => {
    records.push({ method: 'from', args: [table] })
    return query
  })
  createServiceClientMock.mockReturnValue({ rpc, from })
  return {
    authClient: { auth: { getUser } } as unknown as ServerClient,
    getUser,
    rpc,
    from,
    records,
  }
}

describe('getAccountPointsBalance', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('reads the caller balance through the server-only self-scoped RPC', async () => {
    const { authClient, rpc } = setup({ points: 35 })

    await expect(getAccountPointsBalance('user-1', authClient)).resolves.toBe(35)

    expect(rpc).toHaveBeenCalledWith('get_user_points', { p_user: 'user-1' })
  })

  it('returns zero when the self-scoped RPC has no balance row', async () => {
    const { authClient, rpc } = setup({ points: null })

    await expect(getAccountPointsBalance('user-1', authClient)).resolves.toBe(0)
    expect(rpc).toHaveBeenCalledOnce()
  })

  it.each([
    ['missing session', { userId: null }],
    ['anonymous session', { isAnonymous: true }],
    ['different account', { userId: 'other-user' }],
    ['auth error', { authError: { message: 'invalid session' } }],
  ])('fails closed for %s before using the service client', async (_label, options) => {
    const { authClient, rpc } = setup(options)

    await expect(getAccountPointsBalance('user-1', authClient)).rejects.toThrow(
      'تعذر تحميل ملخص حسابك. حاول إعادة تحميل الصفحة.',
    )
    expect(createServiceClientMock).not.toHaveBeenCalled()
    expect(rpc).not.toHaveBeenCalled()
  })

  it('does not hide a server RPC failure as a zero balance', async () => {
    const { authClient } = setup({
      points: null,
      pointsError: { message: 'permission denied' },
    })

    await expect(getAccountPointsBalance('user-1', authClient)).rejects.toThrow(
      'تعذر تحميل ملخص حسابك. حاول إعادة تحميل الصفحة.',
    )
  })
})

describe('getAccountPointsLog', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('reads only the authenticated caller history using an explicit owner filter', async () => {
    const row = {
      id: 'point-1',
      delta: 25,
      reason: 'daily_login',
      balance_after: 125,
      created_at: '2026-12-26T00:00:00.000Z',
    }
    const { authClient, from, records } = setup({ logRows: [row] })

    await expect(getAccountPointsLog('user-1', authClient, 50)).resolves.toEqual([row])

    expect(from).toHaveBeenCalledWith('points_log')
    expect(records).toContainEqual({ method: 'eq', args: ['user_id', 'user-1'] })
    expect(records).toContainEqual({
      method: 'order',
      args: ['created_at', { ascending: false }],
    })
    expect(records).toContainEqual({ method: 'limit', args: [50] })
  })

  it.each([
    ['missing session', { userId: null }],
    ['anonymous session', { isAnonymous: true }],
    ['different account', { userId: 'other-user' }],
    ['auth error', { authError: { message: 'invalid session' } }],
  ])('does not query point history for %s', async (_label, options) => {
    const { authClient, from } = setup(options)

    await expect(getAccountPointsLog('user-1', authClient)).rejects.toThrow(
      'تعذر تحميل سجل النقاط. حاول إعادة تحميل الصفحة.',
    )
    expect(createServiceClientMock).not.toHaveBeenCalled()
    expect(from).not.toHaveBeenCalled()
  })

  it('bounds the requested history window to 100 rows', async () => {
    const { authClient, records } = setup()

    await expect(getAccountPointsLog('user-1', authClient, 5000)).resolves.toEqual([])
    expect(records).toContainEqual({ method: 'limit', args: [100] })
  })

  it('fails closed when the server-only points history query fails', async () => {
    const { authClient } = setup({ logError: { message: 'database unavailable' } })

    await expect(getAccountPointsLog('user-1', authClient)).rejects.toThrow(
      'تعذر تحميل سجل النقاط. حاول إعادة تحميل الصفحة.',
    )
  })
})
