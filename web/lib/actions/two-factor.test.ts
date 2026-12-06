import { beforeEach, describe, expect, it, vi } from 'vitest'
import { authenticator } from 'otplib'
import { checkRateLimit } from '@/lib/rate-limit'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { encryptTwoFactorSecret } from '@/lib/auth/two-factor-crypto'
import { setupTwoFactor, verifyTwoFactor, disableTwoFactor } from './two-factor'

const { createClientMock, createServiceClientMock, checkRateLimitMock, qrMock, checkTotpMock } =
  vi.hoisted(() => ({
    createClientMock: vi.fn(),
    createServiceClientMock: vi.fn(),
    checkRateLimitMock: vi.fn(),
    qrMock: vi.fn(),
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
  authenticator: {
    generateSecret: vi.fn(() => 'JBSWY3DPEHPK3PXP'),
    keyuri: vi.fn(() => 'otpauth://totp/EAH:test'),
    check: checkTotpMock,
  },
}))
vi.mock('qrcode', () => ({
  default: { toDataURL: qrMock },
}))

type ServerClient = Awaited<ReturnType<typeof createClient>>
const ENCRYPTION_KEY = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'

function setup({
  userId = 'user-1',
  anonymous = false,
  authError = null,
  rateLimit = { ok: true, remaining: 4 },
  existing = null,
  readError = null,
}: {
  userId?: string | null
  anonymous?: boolean
  authError?: { message: string } | null
  rateLimit?: { ok: true; remaining: number } | { ok: false; error: string; retryAfter: number }
  existing?: { enabled_at: string | null; secret?: string; backup_codes?: string[] } | null
  readError?: { message: string } | null
} = {}) {
  const getUser = vi.fn().mockResolvedValue({
    data: { user: userId ? { id: userId, email: 'user@example.invalid', is_anonymous: anonymous } : null },
    error: authError,
  })
  createClientMock.mockResolvedValue({ auth: { getUser } } as unknown as ServerClient)
  checkRateLimitMock.mockResolvedValue(rateLimit)
  qrMock.mockResolvedValue('data:image/png;base64,qr')

  const maybeSingle = vi.fn()
    .mockResolvedValueOnce({ data: existing, error: readError })
    .mockResolvedValue({ data: { user_id: 'user-1' }, error: null })
  const upsert = vi.fn().mockReturnThis()
  const insert = vi.fn().mockReturnThis()
  const update = vi.fn().mockReturnThis()
  const remove = vi.fn().mockReturnThis()
  const select = vi.fn().mockReturnThis()
  const eq = vi.fn().mockReturnThis()
  const is = vi.fn().mockReturnThis()
  const builder = { select, eq, is, maybeSingle, upsert, insert, update, delete: remove }
  const service = { from: vi.fn().mockReturnValue(builder) }
  createServiceClientMock.mockReturnValue(service)

  return { upsert, insert, update, remove, select, eq, is, maybeSingle, builder, service }
}

describe('two-factor server actions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubEnv('EAH_2FA_ENCRYPTION_KEY', ENCRYPTION_KEY)
    vi.mocked(authenticator.check).mockReturnValue(false)
  })

  it('does not replace an already-enabled secret during setup', async () => {
    const { upsert, insert, update } = setup({
      existing: { enabled_at: '2026-12-01T12:00:00.000Z' },
    })

    await expect(setupTwoFactor()).resolves.toEqual({
      ok: false,
      error: 'المصادقة الثنائية مفعّلة بالفعل؛ أدخل الرمز الحالي لإيقافها قبل إعادة الإعداد',
    })
    expect(upsert).not.toHaveBeenCalled()
    expect(insert).not.toHaveBeenCalled()
    expect(update).not.toHaveBeenCalled()
    expect(checkRateLimit).toHaveBeenCalledWith(
      expect.anything(),
      'two-factor:setup:user-1',
      { failClosed: true },
    )
  })

  it('encrypts a pending TOTP secret before storing it', async () => {
    const { update } = setup({
      existing: { enabled_at: null, secret: 'old-pending-secret' },
    })

    const result = await setupTwoFactor()

    expect(result).toMatchObject({ ok: true, qr: 'data:image/png;base64,qr' })
    expect(update).toHaveBeenCalledWith({
      secret: expect.stringMatching(/^v1\./),
      backup_codes: [],
    })
    expect(update.mock.calls[0]?.[0].secret).not.toContain('JBSWY3DPEHPK3PXP')
  })

  it('uses insert-only for a new setup instead of an upsert that can overwrite a concurrent activation', async () => {
    const { insert, upsert, update } = setup({ existing: null })

    const result = await setupTwoFactor()

    expect(result).toMatchObject({ ok: true })
    expect(insert).toHaveBeenCalledWith({
      user_id: 'user-1',
      secret: expect.stringMatching(/^v1\./),
      enabled_at: null,
    })
    expect(upsert).not.toHaveBeenCalled()
    expect(update).not.toHaveBeenCalled()
  })

  it('fails closed when the rate-limit service is unavailable or the limit is reached', async () => {
    const { service } = setup({
      rateLimit: { ok: false, error: 'تعذر التحقق الأمني مؤقتًا', retryAfter: 60 },
    })

    await expect(verifyTwoFactor('123456')).resolves.toEqual({
      ok: false,
      error: 'تعذر التحقق الأمني مؤقتًا',
    })
    expect(createServiceClient).not.toHaveBeenCalled()
    expect(service.from).not.toHaveBeenCalled()
  })

  it('does not allow anonymous users to configure two-factor authentication', async () => {
    const { service } = setup({ anonymous: true })

    await expect(setupTwoFactor()).resolves.toEqual({
      ok: false,
      error: 'غير مصرح',
    })
    expect(createServiceClient).not.toHaveBeenCalled()
    expect(service.from).not.toHaveBeenCalled()
  })

  it('decrypts the pending secret and does not enable 2FA when the TOTP code is wrong', async () => {
    const encryptedSecret = encryptTwoFactorSecret('JBSWY3DPEHPK3PXP')
    const { update } = setup({
      existing: { enabled_at: null, secret: encryptedSecret },
    })
    vi.mocked(authenticator.check).mockReturnValue(false)

    await expect(verifyTwoFactor('123456')).resolves.toEqual({
      ok: false,
      error: 'كود غير صحيح',
    })
    expect(authenticator.check).toHaveBeenCalledWith('123456', 'JBSWY3DPEHPK3PXP')
    expect(update).not.toHaveBeenCalled()
  })

  it('does not disable two-factor authentication when the record is not enabled', async () => {
    const encryptedSecret = encryptTwoFactorSecret('JBSWY3DPEHPK3PXP')
    const { remove } = setup({
      existing: { enabled_at: null, secret: encryptedSecret },
    })

    await expect(disableTwoFactor('123456')).resolves.toEqual({
      ok: false,
      error: 'غير مفعّل',
    })
    expect(remove).not.toHaveBeenCalled()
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
})
