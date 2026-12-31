import { beforeEach, describe, expect, it, vi } from 'vitest'

const { requireAdminMock } = vi.hoisted(() => ({
  requireAdminMock: vi.fn(),
}))

vi.mock('@/lib/auth/admin', () => ({
  requireAdmin: requireAdminMock,
}))

import { POST } from './route'

describe('legacy health repair endpoint', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('requires an administrator', async () => {
    requireAdminMock.mockResolvedValueOnce({ ok: false, error: 'غير مصرح' })

    const response = await POST()
    const body = await response.json()

    expect(response.status).toBe(403)
    expect(body.ok).toBe(false)
  })

  it('returns gone and performs no repair even for an administrator', async () => {
    requireAdminMock.mockResolvedValueOnce({ ok: true, userId: 'admin-user' })

    const response = await POST()
    const body = await response.json()

    expect(response.status).toBe(410)
    expect(body.ok).toBe(false)
    expect(body.error).toContain('متوقفة لحماية بيانات المنصة')
    expect(response.headers.get('cache-control')).toContain('no-store')
  })
})
