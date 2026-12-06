import { beforeEach, describe, expect, it, vi } from 'vitest'
import { requireAdmin } from './admin'

const { createClientMock } = vi.hoisted(() => ({
  createClientMock: vi.fn(),
}))

vi.mock('@/lib/supabase/server', () => ({
  createClient: createClientMock,
}))

function setupSupabase({
  user = { id: 'user-1', is_anonymous: false },
  authError = null,
  role = 'super_admin',
  roleError = null,
  rejectAuth = false,
  rejectRole = false,
}: {
  user?: { id: string; is_anonymous: boolean } | null
  authError?: { message: string } | null
  role?: string | null
  roleError?: { message: string } | null
  rejectAuth?: boolean
  rejectRole?: boolean
} = {}) {
  const getUser = rejectAuth
    ? vi.fn().mockRejectedValue(new Error('auth network failure'))
    : vi.fn().mockResolvedValue({ data: { user }, error: authError })

  const maybeSingle = rejectRole
    ? vi.fn().mockRejectedValue(new Error('role network failure'))
    : vi.fn().mockResolvedValue({
        data: role === null ? null : { role },
        error: roleError,
      })
  const eq = vi.fn().mockReturnValue({ maybeSingle })
  const select = vi.fn().mockReturnValue({ eq })
  const from = vi.fn().mockReturnValue({ select })
  const supabase = { auth: { getUser }, from }

  createClientMock.mockResolvedValue(supabase)
  return { supabase, getUser, from, select, eq, maybeSingle }
}

describe('requireAdmin', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns a privileged client only for a verified super_admin role', async () => {
    const { supabase, from, select, eq, maybeSingle } = setupSupabase({
      role: 'super_admin',
    })

    const result = await requireAdmin()

    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.role).toBe('super_admin')
    expect(result.userId).toBe('user-1')
    expect(result.supabase).toBe(supabase)
    expect(from).toHaveBeenCalledWith('user_roles')
    expect(select).toHaveBeenCalledWith('role')
    expect(eq).toHaveBeenCalledWith('user_id', 'user-1')
    expect(maybeSingle).toHaveBeenCalledOnce()
  })

  it.each(['customer', 'merchant', 'admin', null])(
    'denies non-super-admin or legacy roles (%s)',
    async (role) => {
      setupSupabase({ role })
      const result = await requireAdmin()
      expect(result).toEqual({ ok: false, error: 'غير مصرح' })
    },
  )

  it('denies anonymous and missing users before reading the role', async () => {
    const { from } = setupSupabase({ user: null })
    const result = await requireAdmin()

    expect(result).toEqual({ ok: false, error: 'غير مصرح' })
    expect(from).not.toHaveBeenCalled()
  })

  it('fails closed when Supabase client creation rejects', async () => {
    createClientMock.mockRejectedValue(new Error('client unavailable'))

    const result = await requireAdmin()

    expect(result).toEqual({ ok: false, error: 'تعذر التحقق من الصلاحيات' })
  })

  it('fails closed when authentication lookup rejects or returns an error', async () => {
    setupSupabase({ rejectAuth: true })
    expect(await requireAdmin()).toEqual({
      ok: false,
      error: 'تعذر التحقق من الصلاحيات',
    })

    setupSupabase({ authError: { message: 'invalid session' } })
    expect(await requireAdmin()).toEqual({
      ok: false,
      error: 'تعذر التحقق من الصلاحيات',
    })
  })

  it('fails closed when the role query rejects or returns an error', async () => {
    setupSupabase({ rejectRole: true })
    expect(await requireAdmin()).toEqual({
      ok: false,
      error: 'تعذر التحقق من الصلاحيات',
    })

    setupSupabase({ roleError: { message: 'permission denied' } })
    expect(await requireAdmin()).toEqual({
      ok: false,
      error: 'تعذر التحقق من الصلاحيات',
    })
  })
})
