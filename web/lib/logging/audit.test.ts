import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SupabaseClient } from '@supabase/supabase-js'
import { logAudit, logAuditBestEffort, logAuditPhase } from './audit'

const { fromMock, insertMock } = vi.hoisted(() => ({
  fromMock: vi.fn(),
  insertMock: vi.fn(),
}))

function createSupabase(): SupabaseClient {
  return { from: fromMock } as unknown as SupabaseClient
}

describe('admin audit persistence and redaction', () => {
  afterEach(() => vi.restoreAllMocks())

  beforeEach(() => {
    vi.clearAllMocks()
    insertMock.mockResolvedValue({ error: null })
    fromMock.mockReturnValue({ insert: insertMock })
  })

  it('redacts metadata and before/after snapshots before persistence', async () => {
    const persisted = await logAudit(createSupabase(), {
      actorUserId: '11111111-1111-4111-8111-111111111111',
      action: 'profile.update',
      entityType: 'profile',
      metadata: { email: 'owner@example.invalid', reason: 'owner requested update' },
      beforeData: { phone: '+201012345678', displayName: 'Old name' },
      afterData: { access_token: 'private-access-token', displayName: 'New name' },
    })

    expect(persisted).toBe(true)
    expect(fromMock).toHaveBeenCalledWith('audit_logs')
    const payload = insertMock.mock.calls[0]?.[0]
    expect(payload).toMatchObject({
      metadata: { email: '[بريد محجوب]', reason: 'owner requested update' },
      before_data: { phone: '[رقم هاتف محجوب]', displayName: 'Old name' },
      after_data: { access_token: '[محجوب]', displayName: 'New name' },
    })
    expect(JSON.stringify(payload)).not.toContain('owner@example.invalid')
    expect(JSON.stringify(payload)).not.toContain('+201012345678')
    expect(JSON.stringify(payload)).not.toContain('private-access-token')
  })

  it('records requested and outcome phases through the sanitized writer', async () => {
    const input = {
      actorUserId: '11111111-1111-4111-8111-111111111111',
      action: 'settings.update',
      entityType: 'app_settings',
      metadata: { password: 'private-secret', changedKeys: ['site_name'] },
    }

    expect(await logAuditPhase(createSupabase(), input, 'requested')).toBe(true)
    expect(insertMock.mock.calls[0]?.[0]).toMatchObject({
      action: 'settings.update.requested',
      metadata: { password: '[محجوب]', changedKeys: ['site_name'], audit_phase: 'requested' },
    })

    expect(await logAuditPhase(createSupabase(), input, 'succeeded')).toBe(true)
    expect(insertMock.mock.calls[1]?.[0]).toMatchObject({
      action: 'settings.update.succeeded',
      metadata: { audit_phase: 'succeeded' },
    })
  })

  it('returns false when the database reports an insert error', async () => {
    insertMock.mockResolvedValueOnce({ error: new Error('database unavailable') })

    const persisted = await logAudit(createSupabase(), {
      actorUserId: '11111111-1111-4111-8111-111111111111',
      action: 'admin.settings.update',
      entityType: 'setting',
    })

    expect(persisted).toBe(false)
  })

  it('reports best-effort audit failure with safe source and action context', async () => {
    insertMock.mockResolvedValueOnce({ error: new Error('database unavailable') })
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    const saved = await logAuditBestEffort(
      createSupabase(),
      {
        actorUserId: '11111111-1111-4111-8111-111111111111',
        action: 'admin.settings.update',
        entityType: 'setting',
        metadata: { api_key: 'never logged' },
      },
      'admin-settings',
    )

    expect(saved).toBe(false)
    expect(errorSpy).toHaveBeenCalledWith('[audit] failed to persist event', {
      source: 'admin-settings',
      action: 'admin.settings.update',
    })
    expect(errorSpy.mock.calls.flat()).not.toContain('never logged')
    errorSpy.mockRestore()
  })

  it('returns false when the database client throws', async () => {
    fromMock.mockImplementationOnce(() => {
      throw new Error('connection unavailable')
    })

    const persisted = await logAudit(createSupabase(), {
      actorUserId: '11111111-1111-4111-8111-111111111111',
      action: 'admin.settings.update',
      entityType: 'setting',
    })

    expect(persisted).toBe(false)
  })
})
