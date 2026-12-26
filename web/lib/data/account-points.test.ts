import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { createClient } from '@/lib/supabase/server'
import { getAccountPointsBalance } from './account-points'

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
}: {
  userId?: string | null
  isAnonymous?: boolean
  authError?: { message: string } | null
  points?: number | null
  pointsError?: { message: string } | null
} = {}) {
  const getUser = vi.fn().mockResolvedValue({
    data: {
      user: userId ? { id: userId, is_anonymous: isAnonymous } : null,
    },
    error: authError,
  })
  const rpc = vi.fn().mockResolvedValue({ data: points, error: pointsError })
  createServiceClientMock.mockReturnValue({ rpc })
  return {
    authClient: { auth: { getUser } } as unknown as ServerClient,
    getUser,
    rpc,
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
