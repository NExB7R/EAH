import { beforeEach, describe, expect, it, vi } from 'vitest'
import { checkCanInteract } from './standing'
import type { createClient } from '@/lib/supabase/server'

const { createClientMock } = vi.hoisted(() => ({
  createClientMock: vi.fn(),
}))

vi.mock('@/lib/supabase/server', () => ({
  createClient: createClientMock,
}))

type ServerClient = Awaited<ReturnType<typeof createClient>>

function setup({
  userId = 'user-1',
  isAnonymous = false,
  authError = null,
  rejectAuth = false,
  data = { can: true, standing: 'good', reason: null, expires_at: null },
  rpcError = null,
  rejectRpc = false,
}: {
  userId?: string | null
  isAnonymous?: boolean
  authError?: { message: string } | null
  rejectAuth?: boolean
  data?: unknown
  rpcError?: { message: string } | null
  rejectRpc?: boolean
} = {}) {
  const getUser = rejectAuth
    ? vi.fn().mockRejectedValue(new Error('auth network failure'))
    : vi.fn().mockResolvedValue({
        data: {
          user: userId ? { id: userId, is_anonymous: isAnonymous } : null,
        },
        error: authError,
      })
  const rpc = rejectRpc
    ? vi.fn().mockRejectedValue(new Error('RPC network failure'))
    : vi.fn().mockResolvedValue({ data, error: rpcError })
  const client = { auth: { getUser }, rpc }
  createClientMock.mockResolvedValue(client as unknown as ServerClient)
  return { getUser, rpc }
}

describe('checkCanInteract', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('checks only the authenticated session user', async () => {
    const { rpc } = setup()

    await expect(checkCanInteract('user-1')).resolves.toEqual({
      can: true,
      standing: 'good',
      reason: null,
      expiresAt: null,
    })
    expect(rpc).toHaveBeenCalledOnce()
    expect(rpc).toHaveBeenCalledWith('can_interact', { p_user_id: 'user-1' })
  })

  it('fails closed and does not call the RPC for a different user ID', async () => {
    const { rpc } = setup()

    await expect(checkCanInteract('other-user')).resolves.toMatchObject({
      can: false,
      standing: 'restricted',
    })
    expect(rpc).not.toHaveBeenCalled()
  })

  it.each([
    ['anonymous session', { isAnonymous: true }],
    ['missing user', { userId: null }],
    ['auth error', { authError: { message: 'invalid session' } }],
    ['auth rejection', { rejectAuth: true }],
  ])('fails closed for %s', async (_label, options) => {
    const { rpc } = setup(options)

    await expect(checkCanInteract('user-1')).resolves.toMatchObject({
      can: false,
      standing: 'restricted',
    })
    expect(rpc).not.toHaveBeenCalled()
  })

  it('fails closed when the RPC returns an error, rejects or has an invalid shape', async () => {
    const rpcError = setup({ rpcError: { message: 'permission denied' } })
    await expect(checkCanInteract('user-1')).resolves.toMatchObject({ can: false })

    const rpcRejected = setup({ rejectRpc: true })
    await expect(checkCanInteract('user-1')).resolves.toMatchObject({ can: false })

    const invalid = setup({ data: ['not', 'an', 'object'] })
    await expect(checkCanInteract('user-1')).resolves.toMatchObject({ can: false })

    expect(rpcError.rpc).toHaveBeenCalledOnce()
    expect(rpcRejected.rpc).toHaveBeenCalledOnce()
    expect(invalid.rpc).toHaveBeenCalledOnce()
  })
})
