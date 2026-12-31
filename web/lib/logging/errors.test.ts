import { beforeEach, describe, expect, it, vi } from 'vitest'

const { createServiceClientMock, fromMock, insertMock } = vi.hoisted(() => ({
  createServiceClientMock: vi.fn(),
  fromMock: vi.fn(),
  insertMock: vi.fn(),
}))

vi.mock('@/lib/supabase/service', () => ({
  createServiceClient: createServiceClientMock,
}))

vi.mock('@/lib/notifications/server', () => ({
  createNotification: vi.fn(),
}))

vi.mock('./admin-alerts', () => ({
  buildAdminErrorAlert: vi.fn(() => null),
}))

import { logError } from './errors'

describe('system error persistence contract', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    insertMock.mockResolvedValue({ error: null })
    fromMock.mockReturnValue({ insert: insertMock })
    createServiceClientMock.mockReturnValue({ from: fromMock })
  })

  it('persists only the sanitized payload and returns true after a successful insert', async () => {
    const stored = await logError({
      severity: 'medium',
      source: 'server',
      message: 'request failed with access_token=private-server-token',
      path: '/account/reset?token=private-reset-token&step=confirm',
      userId: '11111111-1111-4111-8111-111111111111',
      metadata: {
        api_key: 'private-api-key',
        operation: 'password-reset',
      },
    })

    expect(stored).toBe(true)
    expect(fromMock).toHaveBeenCalledWith('system_errors')
    expect(insertMock).toHaveBeenCalledWith(
      expect.objectContaining({
        severity: 'medium',
        source: 'server',
        message: 'request failed with access_token=[محجوب]',
        path: '/account/reset',
        user_id: '11111111-1111-4111-8111-111111111111',
        metadata: expect.objectContaining({
          api_key: '[محجوب]',
          operation: 'password-reset',
        }),
      }),
    )
    const persisted = JSON.stringify(insertMock.mock.calls[0]?.[0] ?? {})
    expect(persisted).not.toContain('private-server-token')
    expect(persisted).not.toContain('private-reset-token')
    expect(persisted).not.toContain('private-api-key')
  })

  it('returns false when the database rejects the insert', async () => {
    insertMock.mockResolvedValueOnce({ error: new Error('database unavailable') })

    const stored = await logError({
      severity: 'low',
      source: 'api',
      message: 'health check failed',
    })

    expect(stored).toBe(false)
    expect(insertMock).toHaveBeenCalledTimes(1)
  })

  it('returns false when the service client cannot be created', async () => {
    createServiceClientMock.mockImplementationOnce(() => {
      throw new Error('service client unavailable')
    })

    const stored = await logError({
      severity: 'low',
      source: 'cron',
      message: 'scheduled task failed',
    })

    expect(stored).toBe(false)
    expect(insertMock).not.toHaveBeenCalled()
  })
})
