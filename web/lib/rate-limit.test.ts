import type { Ratelimit } from '@upstash/ratelimit'
import { describe, expect, it, vi } from 'vitest'
import { checkRateLimit } from './rate-limit'

describe('checkRateLimit', () => {
  it('returns the remaining quota when the limiter allows a request', async () => {
    const limit = vi.fn().mockResolvedValue({
      success: true,
      remaining: 7,
      reset: Date.now() + 60_000,
    })
    const limiter = { limit } as unknown as Ratelimit

    await expect(checkRateLimit(limiter, 'buyer:123')).resolves.toEqual({
      ok: true,
      remaining: 7,
    })
    expect(limit).toHaveBeenCalledWith('buyer:123')
  })

  it('returns a retry window when the limiter rejects a request', async () => {
    const limit = vi.fn().mockResolvedValue({
      success: false,
      remaining: 0,
      reset: Date.now() + 60_000,
    })
    const limiter = { limit } as unknown as Ratelimit

    await expect(checkRateLimit(limiter, 'buyer:123')).resolves.toEqual({
      ok: false,
      error: 'محاولات كتير — جرب بعد شوية',
      retryAfter: 60,
    })
  })

  it('fails closed when Redis is unavailable and the caller uses default options', async () => {
    const limit = vi.fn().mockRejectedValue(new Error('Redis unavailable'))
    const limiter = { limit } as unknown as Ratelimit

    await expect(checkRateLimit(limiter, 'order:buyer-123')).resolves.toEqual({
      ok: false,
      error: 'تعذر التحقق الأمني مؤقتًا — جرب كمان دقيقة',
      retryAfter: 60,
    })
  })

  it('allows fail-open only when a caller explicitly opts into it', async () => {
    const limit = vi.fn().mockRejectedValue(new Error('Redis unavailable'))
    const limiter = { limit } as unknown as Ratelimit

    await expect(
      checkRateLimit(limiter, 'best-effort:telemetry', { failClosed: false }),
    ).resolves.toEqual({
      ok: true,
      remaining: 0,
    })
  })
})
