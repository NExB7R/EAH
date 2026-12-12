import { beforeEach, describe, expect, it, vi } from 'vitest'
import { POST } from './route'

const { createClientMock, createServiceClientMock, checkRateLimitMock, getClientIpMock } =
  vi.hoisted(() => ({
    createClientMock: vi.fn(),
    createServiceClientMock: vi.fn(),
    checkRateLimitMock: vi.fn(),
    getClientIpMock: vi.fn(),
  }))

vi.mock('@/lib/supabase/server', () => ({
  createClient: createClientMock,
}))

vi.mock('@/lib/supabase/service', () => ({
  createServiceClient: createServiceClientMock,
}))

vi.mock('@/lib/rate-limit', () => ({
  strictLimiter: {},
  checkRateLimit: checkRateLimitMock,
  getClientIp: getClientIpMock,
}))

const USER_ID = '11111111-1111-4111-8111-111111111111'
const PHONE = '01012345678'

type RpcResult = {
  data: unknown
  error?: { message: string } | null
}

function setup({
  user = { id: USER_ID, is_anonymous: false },
  authError = null,
  rpcResult = {
    ok: true,
    found: true,
    viewer: 'user',
    privacy_mode: 'full',
    display_name: 'Visible Name',
    avatar_url: 'https://images.example/avatar.webp',
    business: null,
  },
}: {
  user?: { id: string; is_anonymous: boolean } | null
  authError?: { message: string } | null
  rpcResult?: RpcResult | unknown
} = {}) {
  const getUser = vi.fn().mockResolvedValue({ data: { user }, error: authError })
  const rpc = vi.fn().mockResolvedValue({
    data: rpcResult && typeof rpcResult === 'object' && 'data' in rpcResult
      ? (rpcResult as RpcResult).data
      : rpcResult,
    error: rpcResult && typeof rpcResult === 'object' && 'error' in rpcResult
      ? (rpcResult as RpcResult).error
      : null,
  })

  createClientMock.mockResolvedValue({ auth: { getUser } })
  createServiceClientMock.mockReturnValue({ rpc })
  return { getUser, rpc }
}

function makeRequest(body: unknown = { phone: PHONE, turnstileToken: 'test-token' }) {
  return new Request('https://eah.test/api/find-by-phone', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  }) as Parameters<typeof POST>[0]
}

describe('POST /api/find-by-phone privacy boundary', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubEnv('NODE_ENV', 'test')
    vi.stubEnv('TURNSTILE_SECRET_KEY', '')
    checkRateLimitMock.mockResolvedValue({ ok: true, remaining: 4 })
    getClientIpMock.mockResolvedValue('203.0.113.10')
  })

  it('requires a verified, registered user before calling the privileged RPC', async () => {
    setup({ user: null })
    const response = await POST(makeRequest())

    expect(response.status).toBe(401)
    expect((await response.json()).code).toBe('AUTH_REQUIRED')
    expect(createServiceClientMock).not.toHaveBeenCalled()
    expect(response.headers.get('cache-control')).toContain('no-store')
  })

  it('rejects anonymous auth sessions even though they use the authenticated Postgres role', async () => {
    setup({ user: { id: USER_ID, is_anonymous: true } })
    const response = await POST(makeRequest())

    expect(response.status).toBe(401)
    expect(createServiceClientMock).not.toHaveBeenCalled()
  })

  it('derives the searcher ID from the verified server session and returns an explicit field allowlist', async () => {
    const { rpc } = setup({
      rpcResult: {
        ok: true,
        found: true,
        viewer: 'user',
        privacy_mode: 'full',
        display_name: 'Visible Name',
        avatar_url: 'https://images.example/avatar.webp',
        bio: 'private bio',
        phone: '01000000000',
        trust_score: 99,
        trust_tier: 'legend',
        id: 'private-profile-id',
        role: 'merchant',
        is_premium: true,
        business: null,
      },
    })
    const response = await POST(makeRequest())

    expect(response.status).toBe(200)
    expect(rpc).toHaveBeenCalledWith('search_customer_by_phone', {
      p_phone: PHONE,
      p_searcher_id: USER_ID,
    })
    expect(await response.json()).toEqual({
      found: true,
      user: {
        display_name: 'Visible Name',
        avatar_url: 'https://images.example/avatar.webp',
        is_business: false,
        business_slug: null,
        business_name: null,
        privacy_mode: 'full',
        privacy_note: 'البيانات الشخصية المعروضة محدودة بإعدادات الخصوصية التي اختارها صاحب الحساب.',
      },
    })
  })

  it('never reveals personal identity or avatar when privacy mode is anonymous', async () => {
    setup({
      rpcResult: {
        ok: true,
        found: true,
        viewer: 'user',
        privacy_mode: 'anonymous',
        display_name: null,
        avatar_url: null,
        business: null,
      },
    })
    const response = await POST(makeRequest())

    expect(await response.json()).toMatchObject({
      found: true,
      user: {
        display_name: 'مستخدم على EAH',
        avatar_url: null,
        is_business: false,
        business_slug: null,
        business_name: null,
        privacy_mode: 'anonymous',
      },
    })
  })

  it('returns only public business information for trust-only privacy mode', async () => {
    setup({
      rpcResult: {
        ok: true,
        found: true,
        viewer: 'user',
        privacy_mode: 'trust_only',
        display_name: null,
        avatar_url: null,
        business: {
          name: 'Public Business',
          slug: 'public-business',
          type: 'misc',
          is_verified: true,
          rating_avg: 4.5,
          rating_count: 12,
          is_open: true,
          area: 'شبين القناطر',
        },
      },
    })
    const response = await POST(makeRequest())
    const payload = await response.json()

    expect(payload).toMatchObject({
      found: true,
      user: {
        display_name: 'مستخدم على EAH',
        avatar_url: null,
        is_business: true,
        business_slug: 'public-business',
        business_name: 'Public Business',
        privacy_mode: 'trust_only',
      },
    })
    expect(payload.user).not.toHaveProperty('phone')
    expect(payload.user).not.toHaveProperty('role')
    expect(payload.user).not.toHaveProperty('trust_score')
  })

  it('does not disclose identity when the RPC omits its privacy mode', async () => {
    setup({
      rpcResult: {
        ok: true,
        found: true,
        viewer: 'user',
        display_name: 'Must Not Leak',
        avatar_url: 'https://images.example/avatar.webp',
      },
    })
    const payload = await (await POST(makeRequest())).json()
    expect(payload.user.display_name).toBe('مستخدم على EAH')
    expect(payload.user.avatar_url).toBeNull()
  })

  it('maps database rate limits to 429 without leaking database details', async () => {
    const { rpc } = setup({
      rpcResult: { ok: false, error: 'rate_limit_hour' },
    })
    const response = await POST(makeRequest())

    expect(response.status).toBe(429)
    expect(response.headers.get('retry-after')).toBe('3600')
    expect(await response.json()).toEqual({
      error: 'وصلت للحد المسموح من عمليات البحث. حاول لاحقًا.',
    })
    expect(rpc).toHaveBeenCalledTimes(1)
  })

  it('fails closed on invalid RPC responses and database errors', async () => {
    setup({ rpcResult: { unexpected: true } })
    const invalidResponse = await POST(makeRequest())
    expect(invalidResponse.status).toBe(503)

    setup({ rpcResult: { data: null, error: { message: 'SQL detail must stay private' } } })
    const databaseError = await POST(makeRequest())
    expect(databaseError.status).toBe(503)
    expect((await databaseError.json()).error).toBe('البحث غير متاح مؤقتًا')
  })
})
