import { beforeEach, describe, expect, it, vi } from 'vitest'

const {
  requireAdminMock,
  getClientIpMock,
  checkRateLimitMock,
  runHealthChecksMock,
  getRecentHealthCheckRunsMock,
} = vi.hoisted(() => ({
  requireAdminMock: vi.fn(),
  getClientIpMock: vi.fn(),
  checkRateLimitMock: vi.fn(),
  runHealthChecksMock: vi.fn(),
  getRecentHealthCheckRunsMock: vi.fn(),
}))

vi.mock('@/lib/auth/admin', () => ({ requireAdmin: requireAdminMock }))
vi.mock('@/lib/rate-limit', () => ({
  strictLimiter: {},
  getClientIp: getClientIpMock,
  checkRateLimit: checkRateLimitMock,
}))
vi.mock('@/lib/data/health-checks', () => ({ runHealthChecks: runHealthChecksMock }))
vi.mock('@/lib/data/health-check-history', () => ({
  getRecentHealthCheckRuns: getRecentHealthCheckRunsMock,
}))

import { POST } from './route'

const healthyResult = {
  timestamp: '2026-12-31T00:00:00.000Z',
  totalChecks: 1,
  okCount: 1,
  warnCount: 0,
  errCount: 0,
  checks: [{ id: 'db-connection', label: 'اتصال قاعدة البيانات', status: 'ok', message: 'متصل' }],
  runId: '11111111-1111-4111-8111-111111111111',
  durationMs: 120,
  historySaved: true,
}

function makeRequest(headers: Record<string, string> = {}) {
  return new Request('https://eah.example/api/admin/health-checks', {
    method: 'POST',
    headers,
  })
}

describe('manual admin health check route', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    requireAdminMock.mockResolvedValue({ ok: true, userId: 'admin-user' })
    getClientIpMock.mockResolvedValue('203.0.113.10')
    checkRateLimitMock.mockResolvedValue({ ok: true, remaining: 4 })
    runHealthChecksMock.mockResolvedValue(healthyResult)
    getRecentHealthCheckRunsMock.mockResolvedValue({ available: true, items: [] })
  })

  it('requires an authenticated administrator before any check starts', async () => {
    requireAdminMock.mockResolvedValueOnce({ ok: false, error: 'غير مصرح' })

    const response = await POST(makeRequest())
    const body = await response.json()

    expect(response.status).toBe(403)
    expect(body.ok).toBe(false)
    expect(runHealthChecksMock).not.toHaveBeenCalled()
    expect(checkRateLimitMock).not.toHaveBeenCalled()
  })

  it('rejects cross-site requests before starting a check', async () => {
    const response = await POST(makeRequest({ 'sec-fetch-site': 'cross-site' }))

    expect(response.status).toBe(403)
    expect(runHealthChecksMock).not.toHaveBeenCalled()
  })

  it('fails closed when the rate-limit service is unavailable', async () => {
    checkRateLimitMock
      .mockResolvedValueOnce({ ok: false, error: 'تعذر التحقق الأمني مؤقتًا', retryAfter: 60 })
      .mockResolvedValueOnce({ ok: true, remaining: 4 })

    const response = await POST(makeRequest())
    const body = await response.json()

    expect(response.status).toBe(503)
    expect(response.headers.get('retry-after')).toBe('60')
    expect(body.error).toContain('لم نشغّل الفحص')
    expect(runHealthChecksMock).not.toHaveBeenCalled()
  })

  it('limits repeated manual runs per administrator and IP', async () => {
    checkRateLimitMock
      .mockResolvedValueOnce({ ok: true, remaining: 4 })
      .mockResolvedValueOnce({ ok: false, error: 'محاولات كثيرة', retryAfter: 90 })

    const response = await POST(makeRequest())

    expect(response.status).toBe(429)
    expect(response.headers.get('retry-after')).toBe('90')
    expect(runHealthChecksMock).not.toHaveBeenCalled()
  })

  it('returns the current result and recent durable history without caching', async () => {
    const response = await POST(makeRequest())
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(response.headers.get('cache-control')).toContain('no-store')
    expect(body).toMatchObject({
      runId: healthyResult.runId,
      historySaved: true,
      recentRuns: [],
      historyAvailable: true,
    })
    expect(runHealthChecksMock).toHaveBeenCalledOnce()
    expect(getRecentHealthCheckRunsMock).toHaveBeenCalledWith(8)
    expect(checkRateLimitMock).toHaveBeenCalledTimes(2)
  })

  it('does not reveal internal errors when the check runner throws', async () => {
    runHealthChecksMock.mockRejectedValueOnce(new Error('password=must-not-be-returned'))

    const response = await POST(makeRequest())
    const body = await response.json()

    expect(response.status).toBe(503)
    expect(JSON.stringify(body)).not.toContain('must-not-be-returned')
  })
})
