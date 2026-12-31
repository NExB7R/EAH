import { beforeEach, describe, expect, it, vi } from 'vitest'

const { createServiceClientMock, fromMock, insertMock } = vi.hoisted(() => ({
  createServiceClientMock: vi.fn(),
  fromMock: vi.fn(),
  insertMock: vi.fn(),
}))

vi.mock('server-only', () => ({}))
vi.mock('@/lib/supabase/service', () => ({
  createServiceClient: createServiceClientMock,
}))

import { logUserEvent } from './user-event'

describe('user audit event persistence and redaction', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    insertMock.mockResolvedValue({ error: null })
    fromMock.mockReturnValue({ insert: insertMock })
    createServiceClientMock.mockReturnValue({ from: fromMock })
  })

  it('persists only allowlisted actions with sanitized metadata', async () => {
    const persisted = await logUserEvent({
      userId: '11111111-1111-4111-8111-111111111111',
      action: 'profile.name_update',
      metadata: { new_name: 'owner@example.invalid', sessionToken: 'private-session-token' },
    })

    expect(persisted).toBe(true)
    expect(fromMock).toHaveBeenCalledWith('audit_logs')
    expect(insertMock).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'profile.name_update',
        metadata: {
          new_name: '[بريد محجوب]',
          sessionToken: '[محجوب]',
        },
      }),
    )
    expect(JSON.stringify(insertMock.mock.calls[0]?.[0])).not.toContain('private-session-token')
  })

  it('rejects unsupported actions without creating a privileged client', async () => {
    const persisted = await logUserEvent({
      userId: '11111111-1111-4111-8111-111111111111',
      action: 'admin.make-me-super-admin',
    })

    expect(persisted).toBe(false)
    expect(createServiceClientMock).not.toHaveBeenCalled()
  })

  it('returns false when persistence fails', async () => {
    insertMock.mockResolvedValueOnce({ error: new Error('database unavailable') })

    const persisted = await logUserEvent({
      userId: '11111111-1111-4111-8111-111111111111',
      action: 'profile.avatar_delete',
    })

    expect(persisted).toBe(false)
  })
})
