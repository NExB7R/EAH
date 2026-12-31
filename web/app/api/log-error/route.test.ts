import { beforeEach, describe, expect, it, vi } from 'vitest'

const {
  headersMock,
  createClientMock,
  getUserMock,
  checkRateLimitMock,
  getClientIpMock,
  logErrorMock,
} = vi.hoisted(() => ({
  headersMock: vi.fn(),
  createClientMock: vi.fn(),
  getUserMock: vi.fn(),
  checkRateLimitMock: vi.fn(),
  getClientIpMock: vi.fn(),
  logErrorMock: vi.fn(),
}))

vi.mock('next/headers', () => ({
  headers: headersMock,
}))

vi.mock('@/lib/supabase/server', () => ({
  createClient: createClientMock,
}))

vi.mock('@/lib/rate-limit', () => ({
  strictLimiter: {},
  checkRateLimit: checkRateLimitMock,
  getClientIp: getClientIpMock,
}))

vi.mock('@/lib/logging/errors', () => ({
  logError: logErrorMock,
}))

import { POST } from './route'

const USER_ID = '11111111-1111-4111-8111-111111111111'

function makeRequest(
  body: unknown = {
    message: 'Image upload failed',
    severity: 'critical',
    stack: 'Error: upload failed',
    path: '/account',
  },
) {
  return new Request('https://eah.test/api/log-error', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  }) as Parameters<typeof POST>[0]
}

describe('POST /api/log-error persistence acknowledgement', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    headersMock.mockResolvedValue(new Headers({ 'user-agent': 'EAH test browser' }))
    getUserMock.mockResolvedValue({ data: { user: { id: USER_ID } } })
    createClientMock.mockResolvedValue({
      auth: { getUser: getUserMock },
    })
    getUserMock.mockResolvedValue({ data: { user: { id: USER_ID } } })
    checkRateLimitMock.mockResolvedValue({ ok: true, remaining: 4 })
    getClientIpMock.mockResolvedValue('203.0.113.10')
    logErrorMock.mockResolvedValue(true)
  })

  it('returns 503 and Retry-After when the report was not persisted', async () => {
    logErrorMock.mockResolvedValueOnce(false)

    const response = await POST(makeRequest())

    expect(response.status).toBe(503)
    expect(response.headers.get('retry-after')).toBe('60')
    expect(await response.json()).toEqual({
      ok: false,
      error: 'تعذر حفظ تقرير المشكلة. لم نسجّل نجاحًا غير مؤكد.',
    })
    expect(logErrorMock).toHaveBeenCalledWith({
      severity: 'medium',
      source: 'client',
      message: 'Image upload failed',
      stack: 'Error: upload failed',
      path: '/account',
      userId: USER_ID,
      metadata: { userAgent: 'EAH test browser' },
    })
  })

  it('returns success only after the logger confirms persistence', async () => {
    const response = await POST(makeRequest({ message: 'A recoverable browser error' }))

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true })
    expect(logErrorMock).toHaveBeenCalledWith(
      expect.objectContaining({
        severity: 'medium',
        source: 'client',
        userId: USER_ID,
      }),
    )
  })

  it('does not trust the browser-reported severity', async () => {
    await POST(
      makeRequest({ message: 'Client supplied a critical severity', severity: 'critical' }),
    )

    expect(logErrorMock).toHaveBeenCalledWith(expect.objectContaining({ severity: 'medium' }))
  })

  it('rejects an invalid payload without attempting persistence', async () => {
    const response = await POST(makeRequest({ message: '   ' }))

    expect(response.status).toBe(400)
    expect(logErrorMock).not.toHaveBeenCalled()
  })
})
