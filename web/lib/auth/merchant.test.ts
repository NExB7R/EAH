import { beforeEach, describe, expect, it, vi } from 'vitest'
import { requireMerchantBusiness } from './merchant'

const { createClientMock, serviceFromMock } = vi.hoisted(() => ({
  createClientMock: vi.fn(),
  serviceFromMock: vi.fn(),
}))

vi.mock('server-only', () => ({}))
vi.mock('@/lib/supabase/server', () => ({
  createClient: createClientMock,
}))
// قراءة النشاط بتتم بمفتاح السيرفر لأن trial_used مقفول على جلسة المستخدم
vi.mock('@/lib/supabase/service', () => ({
  createServiceClient: () => ({ from: serviceFromMock }),
}))

type SetupOptions = {
  user?: { id: string; is_anonymous: boolean } | null
  authError?: { message: string } | null
  rejectAuth?: boolean
  role?: string | null
  roleError?: { message: string } | null
  rejectRole?: boolean
  business?: {
    id: string
    slug: string
    name: string
    owner_profile_id: string | null
    trial_used: boolean
    is_published: boolean
  } | null
  businessError?: { message: string } | null
  rejectBusiness?: boolean
}

function setupSupabase(options: SetupOptions = {}) {
  const {
    user = { id: 'user-1', is_anonymous: false },
    authError = null,
    rejectAuth = false,
    role = 'merchant',
    roleError = null,
    rejectRole = false,
    business = {
      id: 'business-1',
      slug: 'business-one',
      name: 'Business One',
      owner_profile_id: 'user-1',
      trial_used: false,
      is_published: true,
    },
    businessError = null,
    rejectBusiness = false,
  } = options

  const getUser = rejectAuth
    ? vi.fn().mockRejectedValue(new Error('auth unavailable'))
    : vi.fn().mockResolvedValue({ data: { user }, error: authError })

  const roleMaybeSingle = rejectRole
    ? vi.fn().mockRejectedValue(new Error('role lookup unavailable'))
    : vi.fn().mockResolvedValue({
        data: role === null ? null : { role },
        error: roleError,
      })
  const roleEq = vi.fn().mockReturnValue({ maybeSingle: roleMaybeSingle })
  const roleSelect = vi.fn().mockReturnValue({ eq: roleEq })

  const businessMaybeSingle = rejectBusiness
    ? vi.fn().mockRejectedValue(new Error('business lookup unavailable'))
    : vi.fn().mockResolvedValue({ data: business, error: businessError })
  const businessLimit = vi.fn().mockReturnValue({ maybeSingle: businessMaybeSingle })
  const businessEq = vi.fn().mockReturnValue({ limit: businessLimit })
  const businessSelect = vi.fn().mockReturnValue({ eq: businessEq })

  const from = vi.fn((table: string) => {
    if (table === 'user_roles') return { select: roleSelect }
    if (table === 'businesses') return { select: businessSelect }
    throw new Error(`Unexpected table: ${table}`)
  })

  const supabase = { auth: { getUser }, from }
  createClientMock.mockResolvedValue(supabase)
  serviceFromMock.mockImplementation(from)

  return { supabase, from, roleEq, businessEq, businessLimit, getUser }
}

describe('requireMerchantBusiness', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns the authenticated merchant activity after role and owner checks', async () => {
    const { supabase, from, roleEq, businessEq, businessLimit } = setupSupabase()

    const result = await requireMerchantBusiness()

    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.userId).toBe('user-1')
    expect(result.supabase).toBe(supabase)
    expect(result.biz).toMatchObject({ id: 'business-1', owner_profile_id: 'user-1' })
    expect(from).toHaveBeenNthCalledWith(1, 'user_roles')
    expect(from).toHaveBeenNthCalledWith(2, 'businesses')
    expect(roleEq).toHaveBeenCalledWith('user_id', 'user-1')
    expect(businessEq).toHaveBeenCalledWith('owner_profile_id', 'user-1')
    expect(businessLimit).toHaveBeenCalledWith(1)
  })

  it.each(['customer', 'super_admin', null])(
    'rejects role %s even when the account owns an activity',
    async (role) => {
      setupSupabase({ role })
      const result = await requireMerchantBusiness()
      expect(result).toEqual({ ok: false, error: 'الصلاحية دي متاحة لصاحب النشاط فقط' })
    },
  )

  it('rejects an activity whose stored owner does not match the session', async () => {
    setupSupabase({
      business: {
        id: 'business-2',
        slug: 'business-two',
        name: 'Business Two',
        owner_profile_id: 'another-user',
        trial_used: false,
        is_published: true,
      },
    })

    expect(await requireMerchantBusiness()).toEqual({
      ok: false,
      error: 'مش مسموحلك تدير النشاط ده',
    })
  })

  it('rejects missing or anonymous sessions before reading account data', async () => {
    const missing = setupSupabase({ user: null })
    expect(await requireMerchantBusiness()).toEqual({
      ok: false,
      error: 'لازم تسجل دخول بحساب صاحب النشاط',
    })
    expect(missing.from).not.toHaveBeenCalled()

    setupSupabase({ user: { id: 'user-1', is_anonymous: true } })
    expect(await requireMerchantBusiness()).toEqual({
      ok: false,
      error: 'لازم تسجل دخول بحساب صاحب النشاط',
    })
  })

  it('fails closed when session lookup rejects or returns an error', async () => {
    setupSupabase({ rejectAuth: true })
    expect((await requireMerchantBusiness()).ok).toBe(false)

    setupSupabase({ authError: { message: 'invalid session' } })
    expect((await requireMerchantBusiness()).ok).toBe(false)
  })

  it('fails closed when role or activity lookup rejects or returns an error', async () => {
    setupSupabase({ rejectRole: true })
    expect((await requireMerchantBusiness()).ok).toBe(false)

    setupSupabase({ roleError: { message: 'permission denied' } })
    expect((await requireMerchantBusiness()).ok).toBe(false)

    setupSupabase({ rejectBusiness: true })
    expect((await requireMerchantBusiness()).ok).toBe(false)

    setupSupabase({ businessError: { message: 'permission denied' } })
    expect((await requireMerchantBusiness()).ok).toBe(false)
  })

  it('rejects a merchant account with no linked activity', async () => {
    setupSupabase({ business: null })
    expect(await requireMerchantBusiness()).toEqual({
      ok: false,
      error: 'مفيش نشاط مرتبط بحسابك',
    })
  })
})
