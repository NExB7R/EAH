import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getTwoFactorState } from './two-factor'
import type { createClient } from '@/lib/supabase/server'

const { createClientMock, createServiceClientMock } = vi.hoisted(() => ({
  createClientMock: vi.fn(),
  createServiceClientMock: vi.fn(),
}))

vi.mock('server-only', () => ({}))
vi.mock('@/lib/supabase/server', () => ({ createClient: createClientMock }))
vi.mock('@/lib/supabase/service', () => ({ createServiceClient: createServiceClientMock }))

type ServerClient = Awaited<ReturnType<typeof createClient>>

function setup({
  userId = 'user-1',
  isAnonymous = false,
  authError = null,
  rejectAuth = false,
  data = { enabled_at: '2026-12-01T12:00:00.000Z', backup_codes: ['one', 'two'] },
  readError = null,
}: {
  userId?: string | null
  isAnonymous?: boolean
  authError?: { message: string } | null
  rejectAuth?: boolean
  data?: { enabled_at: string | null; backup_codes: string[] | null } | null
  readError?: { message: string } | null
} = {}) {
  const getUser = rejectAuth
    ? vi.fn().mockRejectedValue(new Error('auth unavailable'))
    : vi.fn().mockResolvedValue({
        data: { user: userId ? { id: userId, is_anonymous: isAnonymous } : null },
        error: authError,
      })
  const authClient = { auth: { getUser } }
  createClientMock.mockResolvedValue(authClient as unknown as ServerClient)

  const maybeSingle = vi.fn().mockResolvedValue({ data, error: readError })
  const eq = vi.fn().mockReturnValue({ maybeSingle })
  const select = vi.fn().mockReturnValue({ eq })
  const from = vi.fn().mockReturnValue({ select })
  const serviceClient = { from }
  createServiceClientMock.mockReturnValue(serviceClient)
  return { getUser, from, select, eq, maybeSingle }
}

describe('getTwoFactorState', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns the current user security state only for the matching session', async () => {
    const { from, maybeSingle } = setup()

    await expect(getTwoFactorState('user-1')).resolves.toEqual({
      enabled: true,
      enabled_at: '2026-12-01T12:00:00.000Z',
      backup_codes_remaining: 2,
    })
    expect(from).toHaveBeenCalledWith('user_2fa')
    expect(maybeSingle).toHaveBeenCalledOnce()
  })

  it('never queries the private table for a different user ID', async () => {
    const { from } = setup()

    await expect(getTwoFactorState('other-user')).resolves.toEqual({ enabled: false })
    expect(createServiceClientMock).not.toHaveBeenCalled()
    expect(from).not.toHaveBeenCalled()
  })

  it.each([
    ['anonymous user', { isAnonymous: true }],
    ['missing user', { userId: null }],
    ['authentication error', { authError: { message: 'bad session' } }],
    ['authentication rejection', { rejectAuth: true }],
  ])('fails closed for %s', async (_label, options) => {
    setup(options)

    await expect(getTwoFactorState('user-1')).resolves.toEqual({ enabled: false })
    expect(createServiceClientMock).not.toHaveBeenCalled()
  })

  it('fails closed when the private state query returns an error', async () => {
    setup({ readError: { message: 'permission denied' } })

    await expect(getTwoFactorState('user-1')).resolves.toEqual({ enabled: false })
  })

  it('returns disabled when no enabled timestamp exists', async () => {
    setup({ data: { enabled_at: null, backup_codes: ['one'] } })

    await expect(getTwoFactorState('user-1')).resolves.toEqual({ enabled: false })
  })
})
