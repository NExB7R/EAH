import { beforeEach, describe, expect, it, vi } from 'vitest'

const { createServiceClientMock, fromMock, insertMock, selectMock, singleMock } = vi.hoisted(() => ({
  createServiceClientMock: vi.fn(),
  fromMock: vi.fn(),
  insertMock: vi.fn(),
  selectMock: vi.fn(),
  singleMock: vi.fn(),
}))

vi.mock('server-only', () => ({}))
vi.mock('@/lib/supabase/service', () => ({
  createServiceClient: createServiceClientMock,
}))

import { buildHealthCheckRunRecord, getScheduledHealthFreshness, persistHealthCheckRun, SCHEDULED_HEALTH_STALE_AFTER_MS } from './health-check-history'

const input = {
  source: 'manual' as const,
  startedAt: '2026-12-31T00:00:00.000Z',
  completedAt: '2026-12-31T00:00:02.000Z',
  durationMs: 2000,
  result: {
    totalChecks: 2,
    okCount: 1,
    warnCount: 1,
    errCount: 0,
    checks: [
      { id: 'database-connection', label: 'اتصال قاعدة البيانات', status: 'ok' as const, message: 'متصل' },
      { id: 'critical-tables', label: 'الجداول الحرجة', status: 'warning' as const, message: 'تعذر التحقق', details: 'sensitive internal detail' },
    ],
  },
}

describe('scheduled health freshness', () => {
  const now = Date.parse('2026-12-31T12:00:00.000Z')

  it('distinguishes fresh, stale, missing and invalid scheduled timestamps', () => {
    expect(getScheduledHealthFreshness('2026-12-31T11:00:00.000Z', now)).toBe('fresh')
    expect(
      getScheduledHealthFreshness(
        new Date(now - SCHEDULED_HEALTH_STALE_AFTER_MS - 1).toISOString(),
        now,
      ),
    ).toBe('stale')
    expect(getScheduledHealthFreshness(null, now)).toBe('never')
    expect(getScheduledHealthFreshness('not-a-date', now)).toBe('unavailable')
    expect(getScheduledHealthFreshness('2027-01-02T12:00:00.000Z', now)).toBe('unavailable')
  })
})

describe('health check history', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    singleMock.mockResolvedValue({
      data: { id: '11111111-1111-4111-8111-111111111111' },
      error: null,
    })
    selectMock.mockReturnValue({ single: singleMock })
    insertMock.mockReturnValue({ select: selectMock })
    fromMock.mockReturnValue({ insert: insertMock })
    createServiceClientMock.mockReturnValue({ from: fromMock })
  })

  it('stores only a validated commit revision and ignores untrusted revision strings', () => {
    const originalVercel = process.env.VERCEL_GIT_COMMIT_SHA
    const originalGitHub = process.env.GITHUB_SHA
    try {
      process.env.VERCEL_GIT_COMMIT_SHA = 'ABCDEF1234567890'
      process.env.GITHUB_SHA = 'not-a-commit-or-secret'
      expect(buildHealthCheckRunRecord(input).code_revision).toBe('abcdef1234567890')
      process.env.VERCEL_GIT_COMMIT_SHA = 'token=secret-value'
      expect(buildHealthCheckRunRecord(input).code_revision).toBeNull()
    } finally {
      if (originalVercel === undefined) delete process.env.VERCEL_GIT_COMMIT_SHA
      else process.env.VERCEL_GIT_COMMIT_SHA = originalVercel
      if (originalGitHub === undefined) delete process.env.GITHUB_SHA
      else process.env.GITHUB_SHA = originalGitHub
    }
  })

  it('stores only allowlisted check identifiers and statuses, never messages or details', () => {
    const record = buildHealthCheckRunRecord(input)

    expect(record).toMatchObject({
      source: 'manual',
      status: 'warning',
      duration_ms: 2000,
      total_checks: 2,
      ok_count: 1,
      warning_count: 1,
      error_count: 0,
      check_results: [
        { id: 'database-connection', status: 'ok' },
        { id: 'critical-tables', status: 'warning' },
      ],
    })
    expect(JSON.stringify(record)).not.toContain('sensitive internal detail')
    expect(JSON.stringify(record)).not.toContain('تعذر التحقق')
  })

  it('keeps assistant-triggered diagnostic runs separate from button and cron runs', () => {
    const record = buildHealthCheckRunRecord({
      ...input,
      source: 'assistant',
    })

    expect(record.source).toBe('assistant')
  })

  it('derives run status from result counts, not a caller-supplied status', () => {
    const record = buildHealthCheckRunRecord({
      ...input,
      result: { ...input.result, warnCount: 0, errCount: 1 },
    })

    expect(record.status).toBe('error')
    expect(record.total_checks).toBe(2)
  })

  it('persists the data-minimized record and returns the generated run ID', async () => {
    const result = await persistHealthCheckRun(input)

    expect(result).toEqual({
      saved: true,
      id: '11111111-1111-4111-8111-111111111111',
    })
    expect(fromMock).toHaveBeenCalledWith('system_health_runs')
    expect(insertMock).toHaveBeenCalledWith(
      expect.objectContaining({
        check_results: [
          { id: 'database-connection', status: 'ok' },
          { id: 'critical-tables', status: 'warning' },
        ],
      }),
    )
  })

  it('reports persistence failure without leaking database diagnostics', async () => {
    singleMock.mockResolvedValueOnce({
      data: null,
      error: new Error('password=must-not-appear-in-any-response'),
    })

    const result = await persistHealthCheckRun(input)

    expect(result).toEqual({ saved: false, id: null })
    expect(JSON.stringify(result)).not.toContain('must-not-appear')
  })

  it('fails closed when the history table is unavailable', async () => {
    createServiceClientMock.mockImplementationOnce(() => {
      throw new Error('service client unavailable')
    })

    const result = await persistHealthCheckRun(input)

    expect(result).toEqual({ saved: false, id: null })
  })
})
