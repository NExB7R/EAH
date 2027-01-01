import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

const { runHealthChecksMock, getHealthSummaryMock, getErrorsWithFiltersMock } = vi.hoisted(() => ({
  runHealthChecksMock: vi.fn(),
  getHealthSummaryMock: vi.fn(),
  getErrorsWithFiltersMock: vi.fn(),
}))

vi.mock('@/lib/data/health-checks', () => ({ runHealthChecks: runHealthChecksMock }))
vi.mock('@/lib/data/health', () => ({
  getHealthSummary: getHealthSummaryMock,
  getErrorsWithFilters: getErrorsWithFiltersMock,
}))

import {
  ADMIN_DIAGNOSTIC_TOOLS,
  MAX_ADMIN_DIAGNOSTIC_TOOL_CALLS,
  executeAdminDiagnosticTool,
} from './admin-diagnostic-tools'

const healthySummary = {
  available: true,
  topPathsAvailable: true,
  last24h: 2,
  last7d: 5,
  unresolved: 1,
  critical24h: 0,
  topPaths: [{ path: '/private?token=hidden', count: 2 }],
}

describe('allowlisted admin diagnostic tools', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getHealthSummaryMock.mockResolvedValue(healthySummary)
    runHealthChecksMock.mockResolvedValue({
      timestamp: '2026-12-31T10:00:00.000Z',
      totalChecks: 2,
      okCount: 1,
      warnCount: 1,
      errCount: 0,
      checks: [
        {
          id: 'db',
          label: 'اتصال قاعدة البيانات',
          status: 'ok',
          message: 'متصل',
          details: 'private detail',
        },
        {
          id: 'storage',
          label: 'فحص التخزين',
          status: 'warning',
          message: 'token=private-token +201012345678 https://internal.example/secret',
          details: 'must not be included',
        },
      ],
    })
  })

  it('exposes only the three fixed read-only tools and a three-call maximum', () => {
    expect(ADMIN_DIAGNOSTIC_TOOLS.map((tool) => tool.function.name)).toEqual([
      'refresh_health_checks',
      'get_error_metrics',
      'get_recent_incidents',
    ])
    expect(MAX_ADMIN_DIAGNOSTIC_TOOL_CALLS).toBe(3)
    expect(JSON.stringify(ADMIN_DIAGNOSTIC_TOOLS)).not.toMatch(
      /sql|delete|update|insert|execute query/i,
    )
  })

  it('returns a bounded, sanitized health snapshot', async () => {
    const result = await executeAdminDiagnosticTool('refresh_health_checks', '{}')

    expect(result).toMatchObject({
      ok: true,
      tool: 'refresh_health_checks',
      snapshot: {
        checks: { total: 2, healthy: 1, warnings: 1, errors: 0 },
      },
    })
    const output = JSON.stringify(result)
    expect(output).not.toContain('private detail')
    expect(output).not.toContain('private-token')
    expect(output).not.toContain('+201012345678')
    expect(output).not.toContain('https://internal.example')
    expect(output).not.toContain('/private?token=hidden')
    expect(runHealthChecksMock).toHaveBeenCalledTimes(1)
    expect(getHealthSummaryMock).toHaveBeenCalledTimes(1)
  })

  it('returns aggregate metrics and preserves unavailable values as null', async () => {
    getHealthSummaryMock.mockResolvedValueOnce({
      available: false,
      last24h: null,
      last7d: null,
      unresolved: null,
      critical24h: null,
      topPathsAvailable: false,
      topPaths: [],
    })

    const result = await executeAdminDiagnosticTool('get_error_metrics', '{}')

    expect(result).toEqual({
      ok: true,
      tool: 'get_error_metrics',
      metrics: {
        available: false,
        last24h: null,
        last7d: null,
        unresolved: null,
        critical24h: null,
      },
    })
  })

  it('returns recent incidents without IDs, paths, users or raw metadata', async () => {
    getErrorsWithFiltersMock.mockResolvedValueOnce({
      available: true,
      items: [
        {
          id: '11111111-1111-4111-8111-111111111111',
          severity: 'high',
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

    const result = await executeAdminDiagnosticTool('get_recent_incidents', '{"limit":2}')

    expect(getErrorsWithFiltersMock).toHaveBeenCalledWith({
      severity: 'all',
      resolved: 'unresolved',
      limit: 2,
    })
    expect(result).toMatchObject({
      ok: true,
      tool: 'get_recent_incidents',
      incidents: [{ severity: 'high', source: 'api', resolved: false }],
    })
    const output = JSON.stringify(result)
    expect(output).not.toContain('11111111-1111-4111-8111-111111111111')
    expect(output).not.toContain('22222222-2222-4222-8222-222222222222')
    expect(output).not.toContain('/admin/private')
    expect(output).not.toContain('private-token')
    expect(output).not.toContain('+201012345678')
    expect(output).not.toContain('admin@example.invalid')
    expect(output).not.toContain('secret')
  })

  it('rejects unknown tools, malformed JSON, extra arguments and excessive limits', async () => {
    await expect(executeAdminDiagnosticTool('run_sql', '{"sql":"select 1"}')).rejects.toThrow(
      /Unsupported/,
    )
    await expect(executeAdminDiagnosticTool('get_error_metrics', '{')).rejects.toThrow(/valid JSON/)
    await expect(
      executeAdminDiagnosticTool('get_error_metrics', '{"table":"profiles"}'),
    ).rejects.toThrow()
    await expect(
      executeAdminDiagnosticTool('get_recent_incidents', '{"limit":50}'),
    ).rejects.toThrow()
    expect(getHealthSummaryMock).not.toHaveBeenCalled()
    expect(getErrorsWithFiltersMock).not.toHaveBeenCalled()
  })
})
