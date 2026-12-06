import { beforeEach, describe, expect, it, vi } from 'vitest'
import { authenticator } from 'otplib'
import QRCode from 'qrcode'
import { checkRateLimit } from '@/lib/rate-limit'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { setupTwoFactor, verifyTwoFactor, disableTwoFactor } from './two-factor'

const { createClientMock, createServiceClientMock, checkRateLimitMock, qrMock, checkTotpMock } =
  vi.hoisted(() => ({
    createClientMock: vi.fn(),
    createServiceClientMock: vi.fn(),
    checkRateLimitMock: vi.fn(),
    qrMock: vi.fn(),
    checkTotpMock: vi.fn(),
  }))

vi.mock('@/lib/supabase/server', () => ({ createClient: createClientMock }))
vi.mock('@/lib/supabase/service', () => ({ createServiceClient: createServiceClientMock }))
vi.mock('@/lib/rate-limit', () => ({
  strictLimiter: {},
  checkRateLimit: checkRateLimitMock,
}))
vi.mock('otplib', () => ({
  authenticator: {
    generateSecret: vi.fn(() => 'test-secret'),
    keyuri: vi.fn(() => 'otpauth://totp/EAH:test'),
    check: checkTotpMock,
  },
}))
vi.mock('qrcode', () => ({
  default: { toDataURL: qrMock },
}))

type ServerClient = Awaited<ReturnType<typeof createClient>>

function setup({
  userId = 'user-1',
  anonymous = false,
  authError = null,
  rateLimit = { ok: true, remaining: 4 },
  existing = null,
  readError = null,
  writeResult = { data: { user_id: 'user-1' }, error: null },
}: {
  userId?: string | null
  anonymous?: boolean
  authError?: { message: string } | null
  rateLimit?: { ok: true; remaining: number } | { ok: false; error: string; retryAfter: number }
  existing?: { enabled_at: string | null; secret?: string; backup_codes?: string[] } | null
  readError?: { message: string } | null
  writeResult?: { data: { user_id: string } | null; error: { message: string } | null }
} = {}) {
  const getUser = vi.fn().mockResolvedValue({
    data: { user: userId ? { id: userId, email: 'user@example.invalid', is_anonymous: anonymous } : null },
    error: authError,
  })
  createClientMock.mockResolvedValue({ auth: { getUser } } as unknown as ServerClient)
  checkRateLimitMock.mockResolvedValue(rateLimit)
  qrMock.mockResolvedValue('data:image/png;base64,qr')

  const maybeSingle = vi.fn().mockResolvedValue({
    data: existing,
    error: readError,
  })
  const upsert = vi.fn().mockResolvedValue({ error: null })
  const update = vi.fn().mockReturnThis()
  const remove = vi.fn().mockReturnThis()
  const select = vi.fn().mockReturnThis()
  const eq = vi.fn().mockReturnThis()
  const is = vi.fn().mockReturnThis()
  const builder = { select, eq, is, maybeSingle, upsert, update, delete: remove }
  const service = { from: vi.fn().mockReturnValue(builder) }
  createServiceClientMock.mockReturnValue(service)

  return { getUser, maybeSingle, upsert, update, remove, builder, service }
}

describe('two-factor server actions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(authenticator.check).mockReturnValue(false)
  })

  it('does not replace an already-enabled secret during setup', async () => {
    const { upsert } = setup({
      existing: { enabled_at: '2026-12-01T12:00:00.000Z' },
    })

    await expect(setupTwoFactor()).resolves.toEqual({
      ok: false,
      error: 'المصادقة الثنائية مفعّلة بالفعل؛ أدخل الرمز الحالي لإيقافها قبل إعادة الإعداد',
    })
    expect(upsert).not.toHaveBeenCalled()
    expect(checkRateLimit).toHaveBeenCalledWith(
      expect.anything(),
      'two-factor:setup:user-1',
      { failClosed: true },
    )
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

  it('does not enable two-factor authentication when the TOTP code is wrong', async () => {
    const { update } = setup({
      existing: { enabled_at: null, secret: 'test-secret' },
    })
    vi.mocked(authenticator.check).mockReturnValue(false)

    await expect(verifyTwoFactor('123456')).resolves.toEqual({
      ok: false,
      error: 'كود غير صحيح',
    })
    expect(update).not.toHaveBeenCalled()
  })

  it('does not disable two-factor authentication when no enabled secret exists', async () => {
    const { remove } = setup({
      existing: { enabled_at: null, secret: 'pending-secret' },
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
