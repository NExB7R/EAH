import { beforeEach, describe, expect, it, vi } from 'vitest'
import { POST } from './route'

const { createServiceClientMock, checkRateLimitMock, getClientIpMock } = vi.hoisted(() => ({
  createServiceClientMock: vi.fn(),
  checkRateLimitMock: vi.fn(),
  getClientIpMock: vi.fn(),
}))

vi.mock('@/lib/supabase/service', () => ({
  createServiceClient: createServiceClientMock,
}))

vi.mock('@/lib/rate-limit', () => ({
  strictLimiter: {},
  checkRateLimit: checkRateLimitMock,
  getClientIp: getClientIpMock,
}))

const BUSINESS_ID = '11111111-1111-4111-8111-111111111111'

type ServiceSetup = {
  business?: { slug: string; is_published: boolean } | null
  businessError?: { message: string } | null
  insertError?: { message: string } | null
}

function setupService({
  business = { slug: 'real-local-business', is_published: true },
  businessError = null,
  insertError = null,
}: ServiceSetup = {}) {
  const maybeSingle = vi.fn().mockResolvedValue({ data: business, error: businessError })
  const businessEq = vi.fn().mockReturnValue({ maybeSingle })
  const businessSelect = vi.fn().mockReturnValue({ eq: businessEq })
  const insert = vi.fn().mockResolvedValue({ error: insertError })
  const from = vi.fn((table: string) => {
    if (table === 'businesses') return { select: businessSelect }
    if (table === 'engagement_events') return { insert }
    throw new Error(`Unexpected table: ${table}`)
  })

  createServiceClientMock.mockReturnValue({ from })

  return { from, businessSelect, businessEq, maybeSingle, insert }
}

function request(body: unknown, headers: Record<string, string> = {}): Parameters<typeof POST>[0] {
  return new Request('https://eah.test/api/track-action', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  }) as Parameters<typeof POST>[0]
}

describe('POST /api/track-action', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    checkRateLimitMock.mockResolvedValue({ ok: true, remaining: 4 })
    getClientIpMock.mockResolvedValue('203.0.113.10')
  })

  it('records only a published non-QA business action', async () => {
    const service = setupService()
    const response = await POST(
      request({ action: 'whatsapp', businessId: BUSINESS_ID }, { 'user-agent': 'EAH test browser' }),
    )

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true })
    expect(service.businessSelect).toHaveBeenCalledWith('slug, is_published')
    expect(service.businessEq).toHaveBeenCalledWith('id', BUSINESS_ID)
    expect(service.insert).toHaveBeenCalledWith({
      business_id: BUSINESS_ID,
      action: 'whatsapp',
      ip_hash: null,
      user_agent: 'EAH test browser',
    })
  })

  it('does not create events for missing or unpublished businesses', async () => {
    for (const business of [
      null,
      { slug: 'real-local-business', is_published: false },
    ]) {
      vi.clearAllMocks()
      checkRateLimitMock.mockResolvedValue({ ok: true, remaining: 4 })
      getClientIpMock.mockResolvedValue('203.0.113.10')
      const service = setupService({ business })
      const response = await POST(request({ action: 'phone_reveal', businessId: BUSINESS_ID }))

      expect(response.status).toBe(404)
      expect(service.insert).not.toHaveBeenCalled()
    }
  })

  it('never records synthetic demo or QA fixture activity', async () => {
    for (const slug of ['demo-coffee-shop', 'qa-test-batch-01', 'eah-qa-test-batch-02']) {
      vi.clearAllMocks()
      checkRateLimitMock.mockResolvedValue({ ok: true, remaining: 4 })
      getClientIpMock.mockResolvedValue('203.0.113.10')
      const service = setupService({ business: { slug, is_published: true } })
      const response = await POST(request({ action: 'review', businessId: BUSINESS_ID }))

      expect(response.status).toBe(404)
      expect(service.insert).not.toHaveBeenCalled()
    }
  })

  it('fails closed when the public-business lookup cannot be verified', async () => {
    const service = setupService({ businessError: { message: 'database unavailable' } })
    const response = await POST(request({ action: 'comment', businessId: BUSINESS_ID }))

    expect(response.status).toBe(503)
    expect(await response.json()).toEqual({ ok: false, error: 'تعذر التحقق من النشاط' })
    expect(service.insert).not.toHaveBeenCalled()
  })

  it('does not touch the database when rate limiting is unavailable or denies the request', async () => {
    for (const result of [
      { ok: false, error: 'تعذر التحقق الأمني مؤقتًا', retryAfter: 60 },
      { ok: false, error: 'محاولات كتير', retryAfter: 60 },
    ]) {
      vi.clearAllMocks()
      checkRateLimitMock.mockResolvedValue(result)
      getClientIpMock.mockResolvedValue('203.0.113.10')
      const response = await POST(request({ action: 'comment', businessId: BUSINESS_ID }))

      expect(response.status).toBe(result.error.startsWith('تعذر') ? 503 : 429)
      expect(createServiceClientMock).not.toHaveBeenCalled()
    }
  })
})
