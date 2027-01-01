import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

const { getErrorsWithFiltersMock } = vi.hoisted(() => ({
  getErrorsWithFiltersMock: vi.fn(),
}))

vi.mock('@/lib/data/health', () => ({
  getErrorsWithFilters: getErrorsWithFiltersMock,
}))

import {
  ADMIN_DIAGNOSTIC_TOOLS,
  MAX_ADMIN_DIAGNOSTIC_TOOL_CALLS,
  MAX_ADMIN_DIAGNOSTIC_TOOL_RESULT_CHARS,
  executeAdminDiagnosticTool,
} from './admin-diagnostic-tools'

const snapshot = {
  checkedAt: '2026-12-31T10:00:00.000Z',
  checks: { total: 2, healthy: 1, warnings: 1, errors: 0 },
  errors: {
    available: true,
    last24h: 2,
    last7d: 5,
    unresolved: 1,
    critical24h: 0,
  },
  findings: [{ name: 'فحص التخزين', status: 'warning' as const, message: 'token=[محجوب]' }],
}

describe('allowlisted admin diagnostic tools', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('exposes only three fixed read-only tools with bounded results', () => {
    expect(ADMIN_DIAGNOSTIC_TOOLS.map((tool) => tool.function.name)).toEqual([
      'get_health_snapshot',
      'get_error_metrics',
      'get_recent_incidents',
    ])
    expect(MAX_ADMIN_DIAGNOSTIC_TOOL_CALLS).toBe(3)
    expect(MAX_ADMIN_DIAGNOSTIC_TOOL_RESULT_CHARS).toBe(8000)
    expect(JSON.stringify(ADMIN_DIAGNOSTIC_TOOLS)).not.toMatch(
      /sql|delete|update|insert|execute query/i,
    )
  })

  it('returns the current request snapshot without rerunning health checks', async () => {
    const result = await executeAdminDiagnosticTool('get_health_snapshot', '{}', { snapshot })

    expect(result).toEqual({ ok: true, tool: 'get_health_snapshot', snapshot })
    expect(getErrorsWithFiltersMock).not.toHaveBeenCalled()
  })

  it('returns only aggregate error metrics already in the request snapshot', async () => {
    const result = await executeAdminDiagnosticTool('get_error_metrics', '{}', { snapshot })

    expect(result).toEqual({ ok: true, tool: 'get_error_metrics', metrics: snapshot.errors })
    expect(getErrorsWithFiltersMock).not.toHaveBeenCalled()
  })

  it('returns recent incident content without IDs, paths, user data or metadata', async () => {
    getErrorsWithFiltersMock.mockResolvedValueOnce({
      available: true,
      items: [
        {
          id: '11111111-1111-4111-8111-111111111111',
          severity: 'critical',
          source: 'api',
          path: '/admin/private',
          message: 'token=private-token phone=+201012345678 email=admin@example.invalid',
          user_id: '22222222-2222-4222-8222-222222222222',
          metadata: { api_key: 'secret' },
          resolved_at: null,
          created_at: '2026-12-31T09:00:00.000Z',
        },
      ],
    })

    const result = await executeAdminDiagnosticTool('get_recent_incidents', '{"limit":2}', {
      snapshot,
    })

    expect(getErrorsWithFiltersMock).toHaveBeenCalledWith({
      severity: 'all',
      resolved: 'unresolved',
      limit: 2,
    })
    expect(result).toMatchObject({
      ok: true,
      tool: 'get_recent_incidents',
      incidents: [
        {
          severity: 'critical',
          source: 'api',
          resolved: false,
        },
      ],
    })
    const json = JSON.stringify(result)
    expect(json).not.toContain('11111111-1111-4111-8111-111111111111')
    expect(json).not.toContain('22222222-2222-4222-8222-222222222222')
    expect(json).not.toContain('/admin/private')
    expect(json).not.toContain('private-token')
    expect(json).not.toContain('+201012345678')
    expect(json).not.toContain('admin@example.invalid')
    expect(json).not.toContain('secret')
  })

  it('caps incident count and sanitizes invalid fields/timestamps', async () => {
    getErrorsWithFiltersMock.mockResolvedValueOnce({
      available: true,
      items: Array.from({ length: 7 }, (_, index) => ({
        severity: 'unexpected',
        source: 'unknown-source',
        message: `incident ${index}`,
        created_at: 'not-a-date',
        resolved_at: null,
      })),
    })

    const result = await executeAdminDiagnosticTool('get_recent_incidents', '{"limit":5}', {
      snapshot,
    })

    expect((result.incidents as unknown[]).length).toBe(5)
    expect(result.incidents).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          severity: 'medium',
          source: 'unknown',
          createdAt: 'وقت غير متاح',
        }),
      ]),
    )
  })

  it('rejects unknown tools, malformed JSON, extra arguments, oversize input and excessive limits', async () => {
    await expect(
      executeAdminDiagnosticTool('run_sql', '{"sql":"select 1"}', { snapshot }),
    ).rejects.toThrow(/Unsupported/)
    await expect(
      executeAdminDiagnosticTool('get_error_metrics', '{', { snapshot }),
    ).rejects.toThrow(/valid JSON/)
    await expect(
      executeAdminDiagnosticTool('get_error_metrics', '{"table":"profiles"}', { snapshot }),
    ).rejects.toThrow()
    await expect(
      executeAdminDiagnosticTool('get_recent_incidents', '{"limit":50}', { snapshot }),
    ).rejects.toThrow()
    await expect(
      executeAdminDiagnosticTool('get_error_metrics', ' '.repeat(1025), { snapshot }),
    ).rejects.toThrow(/size/)
    expect(getErrorsWithFiltersMock).not.toHaveBeenCalled()
  })
})

