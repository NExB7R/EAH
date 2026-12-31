import { describe, expect, it, vi } from 'vitest'

const { createServiceClientMock, requireAdminMock } = vi.hoisted(() => ({
  createServiceClientMock: vi.fn(),
  requireAdminMock: vi.fn(),
}))

vi.mock('@/lib/supabase/service', () => ({
  createServiceClient: createServiceClientMock,
}))

vi.mock('@/lib/auth/admin', () => ({
  requireAdmin: requireAdminMock,
}))

import { sanitizeSystemErrorForDisplay } from './health'

describe('historical health error display redaction', () => {
  it('sanitizes old rows before they reach the admin interface', () => {
    const safe = sanitizeSystemErrorForDisplay({
      id: '11111111-1111-4111-8111-111111111111',
      severity: 'high',
      source: 'server',
      path: '/api/profile?access_token=old-secret',
      message:
        'Authorization: Bearer old-session-token-123456 email=test@example.invalid phone=+201012345678',
      user_id: '22222222-2222-4222-8222-222222222222',
      metadata: {
        api_key: 'old-provider-key',
        nested: { sessionToken: 'old-session-token' },
        safe: 'visible diagnostic label',
      },
      resolved_at: null,
      created_at: '2026-12-30T12:00:00.000Z',
    })

    expect(safe.path).toBe('/api/profile')
    expect(safe.source).toBe('server')
    expect(safe.message).not.toContain('old-session-token-123456')
    expect(safe.message).not.toContain('test@example.invalid')
    expect(safe.message).not.toContain('+201012345678')
    expect(JSON.stringify(safe.metadata)).not.toContain('old-provider-key')
    expect(JSON.stringify(safe.metadata)).not.toContain('old-session-token')
    expect(safe.metadata.safe).toBe('visible diagnostic label')
  })

  it('normalizes unknown sources rather than rendering arbitrary stored text', () => {
    const safe = sanitizeSystemErrorForDisplay({
      id: '11111111-1111-4111-8111-111111111111',
      severity: 'medium',
      source: '<script>alert(1)</script>',
      path: null,
      message: 'safe message',
      user_id: null,
      metadata: {},
      resolved_at: null,
      created_at: '2026-12-30T12:00:00.000Z',
    })

    expect(safe.source).toBe('unknown')
    expect(safe.message).toBe('safe message')
  })
})
