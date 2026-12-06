import { beforeEach, describe, expect, it, vi } from 'vitest'
import { authenticator } from 'otplib'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { checkRateLimit } from '@/lib/rate-limit'
import { setupTwoFactor, verifyTwoFactor, disableTwoFactor } from './two-factor'

const { createClientMock, createServiceClientMock, checkRateLimitMock, checkTotpMock } =
  vi.hoisted(() => ({
    createClientMock: vi.fn(),
    createServiceClientMock: vi.fn(),
    checkRateLimitMock: vi.fn(),
    checkTotpMock: vi.fn(),
  }))

vi.mock('server-only', () => ({}))
vi.mock('@/lib/supabase/server', () => ({ createClient: createClientMock }))
vi.mock('@/lib/supabase/service', () => ({ createServiceClient: createServiceClientMock }))
vi.mock('@/lib/rate-limit', () => ({
  strictLimiter: {},
  checkRateLimit: checkRateLimitMock,
}))
vi.mock('otplib', () => ({
  authenticator: { check: checkTotpMock },
}))

type ServerClient = Awaited<ReturnType<typeof createClient>>

function setup({
  userId = 'user-1',
  authError = null,
  rateLimit = { ok: true, remaining: 4 },
  row = null,
  readError = null,
}: {
  userId?: string | null
  authError?: { message: string } | null
  rateLimit?: { ok: true; remaining: number } | { ok: false; error: string; retryAfter: number }
  row?: { enabled_at: string | null; secret: string } | null
  readError?: { message: string } | null
} = {}) {
  const getUser = vi.fn().mockResolvedValue({
    data: { user: userId ? { id: userId, is_anonymous: false } : null },
    error: authError,
  })
  createClientMock.mockResolvedValue({ auth: { getUser } } as unknown as ServerClient)
  checkRateLimitMock.mockResolvedValue(rateLimit)

  const maybeSingle = vi.fn().mockResolvedValue({ data: row, error: readError })
  const eq = vi.fn().mockReturnThis()
  const select = vi.fn().mockReturnThis()
  const remove = vi.fn().mockReturnThis()
  const builder = { select, eq, maybeSingle, delete: remove }
  const service = { from: vi.fn().mockReturnValue(builder) }
  createServiceClientMock.mockReturnValue(service)

  return { getUser, maybeSingle, eq, select, remove, service }
}

describe('two-factor server actions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(authenticator.check).mockReturnValue(false)
  })

  it('keeps setup disabled server-side until login enforcement is implemented', async () => {
    setup()

    await expect(setupTwoFactor()).resolves.toEqual({
      ok: false,
      error: 'المصادقة الثنائية غير متاحة حاليًا حتى يكتمل فرض رمز التحقق عند تسجيل الدخول.',
    })
    expect(createServiceClient).not.toHaveBeenCalled()
    expect(checkRateLimit).not.toHaveBeenCalled()
  })

  it('keeps TOTP activation disabled server-side until login enforcement is implemented', async () => {
    setup()

    await expect(verifyTwoFactor('123456')).resolves.toEqual({
      ok: false,
      error: 'المصادقة الثنائية غير متاحة حاليًا حتى يكتمل فرض رمز التحقق عند تسجيل الدخول.',
    })
    expect(createServiceClient).not.toHaveBeenCalled()
    expect(checkRateLimit).not.toHaveBeenCalled()
  })

  it('rejects malformed disable codes before reading private account data', async () => {
    const { service } = setup()

    await expect(disableTwoFactor('12')).resolves.toEqual({
      ok: false,
      error: 'الكود لازم 6 أرقام',
    })
    expect(createServiceClient).not.toHaveBeenCalled()
    expect(service.from).not.toHaveBeenCalled()
  })

  it('fails closed when the rate-limit service is unavailable', async () => {
    const { service } = setup({
      rateLimit: { ok: false, error: 'تعذر التحقق الأمني مؤقتًا', retryAfter: 60 },
    })

    await expect(disableTwoFactor('123456')).resolves.toEqual({
      ok: false,
      error: 'تعذر التحقق الأمني مؤقتًا',
    })
    expect(createServiceClient).not.toHaveBeenCalled()
    expect(service.from).not.toHaveBeenCalled()
  })

  it('does not call service-role reads when the session lookup fails', async () => {
    const { service } = setup({ authError: { message: 'session unavailable' } })

    await expect(disableTwoFactor('123456')).resolves.toEqual({
      ok: false,
      error: 'غير مصرح',
    })
    expect(createServiceClient).not.toHaveBeenCalled()
    expect(service.from).not.toHaveBeenCalled()
  })

  it('allows the disable flow to proceed only for the current session user row', async () => {
    const { service, eq } = setup({
      row: { secret: 'v1.encrypted-secret-envelope', enabled_at: null },
    })

    await expect(disableTwoFactor('123456')).resolves.toEqual({
      ok: false,
      error: 'غير مفعّل',
    })
    expect(checkRateLimit).toHaveBeenCalledWith(
      expect.anything(),
      'two-factor:disable:user-1',
      { failClosed: true },
    )
    expect(eq).toHaveBeenCalledWith('user_id', 'user-1')
    expect(service.from).toHaveBeenCalledWith('user_2fa')
  })
})
