import { beforeEach, describe, expect, it, vi } from 'vitest'

const {
  requireAdminMock,
  getClientIpMock,
  checkRateLimitMock,
  chatCompletionMock,
  runHealthChecksMock,
  getHealthSummaryMock,
  createServiceClientMock,
  executeAdminDiagnosticToolMock,
} = vi.hoisted(() => ({
  requireAdminMock: vi.fn(),
  getClientIpMock: vi.fn(),
  checkRateLimitMock: vi.fn(),
  chatCompletionMock: vi.fn(),
  runHealthChecksMock: vi.fn(),
  getHealthSummaryMock: vi.fn(),
  createServiceClientMock: vi.fn(),
  executeAdminDiagnosticToolMock: vi.fn(),
}))

vi.mock('@/lib/auth/admin', () => ({ requireAdmin: requireAdminMock }))
vi.mock('@/lib/rate-limit', () => ({
  strictLimiter: {},
  checkRateLimit: checkRateLimitMock,
  getClientIp: getClientIpMock,
}))
vi.mock('@/lib/ai/providers', () => ({ chatCompletion: chatCompletionMock }))
vi.mock('@/lib/data/health-checks', () => ({ runHealthChecks: runHealthChecksMock }))
vi.mock('@/lib/data/health', () => ({ getHealthSummary: getHealthSummaryMock }))
vi.mock('@/lib/supabase/service', () => ({ createServiceClient: createServiceClientMock }))
vi.mock('@/lib/ai/admin-diagnostic-tools', () => ({
  ADMIN_DIAGNOSTIC_TOOLS: [
    {
      type: 'function',
      function: {
        name: 'get_health_snapshot',
        description: 'read only',
        parameters: { type: 'object', properties: {} },
      },
    },
    {
      type: 'function',
      function: {
        name: 'get_error_metrics',
        description: 'read only',
        parameters: { type: 'object', properties: {} },
      },
    },
    {
      type: 'function',
      function: {
        name: 'get_recent_incidents',
        description: 'read only',
        parameters: { type: 'object', properties: {} },
      },
    },
  ],
  MAX_ADMIN_DIAGNOSTIC_TOOL_CALLS: 3,
  MAX_ADMIN_DIAGNOSTIC_TOOL_RESULT_CHARS: 8000,
  executeAdminDiagnosticTool: executeAdminDiagnosticToolMock,
}))
vi.mock('@/lib/ai/prompt-guard', () => ({ hasPromptInjection: vi.fn(() => false) }))

import { POST } from './route'

const USER_ID = '11111111-1111-4111-8111-111111111111'

function makeRequest(
  body: unknown = { question: 'راجع حالة قاعدة البيانات' },
  headers: Record<string, string> = {},
) {
  return new Request('https://eah.test/api/admin/assistant', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  })
}

const health = {
  timestamp: '2026-12-31T10:00:00.000Z',
  totalChecks: 1,
  okCount: 1,
  warnCount: 0,
  errCount: 0,
  checks: [{ id: 'db', label: 'اتصال قاعدة البيانات', status: 'ok', message: 'متصل' }],
}

const summary = {
  available: true,
  topPathsAvailable: true,
  last24h: 1,
  last7d: 2,
  unresolved: 0,
  critical24h: 0,
  topPaths: [],
}

describe('POST /api/admin/assistant safe diagnostic tools', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    requireAdminMock.mockResolvedValue({ ok: true, userId: USER_ID })
    getClientIpMock.mockResolvedValue('203.0.113.10')
    checkRateLimitMock.mockResolvedValue({ ok: true, remaining: 4 })
    runHealthChecksMock.mockResolvedValue(health)
    getHealthSummaryMock.mockResolvedValue(summary)
    executeAdminDiagnosticToolMock.mockResolvedValue({
      ok: true,
      tool: 'get_error_metrics',
      metrics: { last24h: 1, last7d: 2, unresolved: 0, critical24h: 0 },
    })
  })

  it('executes only the fixed tool and requests a final text-only answer', async () => {
    chatCompletionMock
      .mockResolvedValueOnce({
        choices: [
          {
            message: {
              role: 'assistant',
              content: null,
              tool_calls: [
                {
                  id: 'call_metrics_1',
                  type: 'function',
                  function: { name: 'get_error_metrics', arguments: '{}' },
                },
              ],
            },
          },
        ],
      })
      .mockResolvedValueOnce({
        choices: [
          { message: { role: 'assistant', content: 'الحالة مستقرة ولا توجد حوادث حرجة.' } },
        ],
      })

    const response = await POST(makeRequest())
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.ok).toBe(true)
    expect(body.reply).toContain('الحالة مستقرة')
    expect(executeAdminDiagnosticToolMock).toHaveBeenCalledWith('get_error_metrics', '{}', {
      snapshot: expect.any(Object),
    })
    expect(chatCompletionMock).toHaveBeenCalledTimes(2)
    expect(chatCompletionMock.mock.calls[0]?.[1]).toHaveLength(3)
    expect(chatCompletionMock.mock.calls[1]).toHaveLength(1)
    const finalMessages = chatCompletionMock.mock.calls[1]?.[0]
    expect(finalMessages?.some((message: { role: string }) => message.role === 'tool')).toBe(true)
    const toolMessage = finalMessages?.find(
      (message: { role: string; content: string }) => message.role === 'tool',
    )
    expect(toolMessage?.content).toContain('تنبيه أمان')
    expect(toolMessage?.content).toContain('\n')
  })

  it('rejects more than three tool calls before executing any tool', async () => {
    chatCompletionMock.mockResolvedValueOnce({
      choices: [
        {
          message: {
            role: 'assistant',
            content: null,
            tool_calls: [1, 2, 3, 4].map((number) => ({
              id: `call_${number}`,
              type: 'function',
              function: { name: 'get_error_metrics', arguments: '{}' },
            })),
          },
        },
      ],
    })

    const response = await POST(makeRequest())

    expect(response.status).toBe(502)
    expect(executeAdminDiagnosticToolMock).not.toHaveBeenCalled()
    expect(chatCompletionMock).toHaveBeenCalledTimes(1)
  })

  it('rejects unknown tool names before executing any tool', async () => {
    chatCompletionMock.mockResolvedValueOnce({
      choices: [
        {
          message: {
            role: 'assistant',
            content: null,
            tool_calls: [
              {
                id: 'call_valid_first',
                type: 'function',
                function: { name: 'get_error_metrics', arguments: '{}' },
              },
              {
                id: 'call_unknown',
                type: 'function',
                function: { name: 'run_sql', arguments: '{"sql":"select 1"}' },
              },
            ],
          },
        },
      ],
    })

    const response = await POST(makeRequest())

    expect(response.status).toBe(502)
    expect(executeAdminDiagnosticToolMock).not.toHaveBeenCalled()
  })

  it('rejects duplicate tool names before executing any tool', async () => {
    chatCompletionMock.mockResolvedValueOnce({
      choices: [
        {
          message: {
            role: 'assistant',
            content: null,
            tool_calls: [
              {
                id: 'call_metrics_a',
                type: 'function',
                function: { name: 'get_error_metrics', arguments: '{}' },
              },
              {
                id: 'call_metrics_b',
                type: 'function',
                function: { name: 'get_error_metrics', arguments: '{}' },
              },
            ],
          },
        },
      ],
    })

    const response = await POST(makeRequest())

    expect(response.status).toBe(502)
    expect(executeAdminDiagnosticToolMock).not.toHaveBeenCalled()
    expect(chatCompletionMock).toHaveBeenCalledTimes(1)
  })

  it('rejects duplicate call IDs before executing any tool', async () => {
    chatCompletionMock.mockResolvedValueOnce({
      choices: [
        {
          message: {
            role: 'assistant',
            content: null,
            tool_calls: [
              {
                id: 'call_duplicate',
                type: 'function',
                function: { name: 'get_error_metrics', arguments: '{}' },
              },
              {
                id: 'call_duplicate',
                type: 'function',
                function: { name: 'get_recent_incidents', arguments: '{"limit":2}' },
              },
            ],
          },
        },
      ],
    })

    const response = await POST(makeRequest())

    expect(response.status).toBe(502)
    expect(executeAdminDiagnosticToolMock).not.toHaveBeenCalled()
  })

  it('rejects a diagnostic result larger than the server limit', async () => {
    executeAdminDiagnosticToolMock.mockResolvedValueOnce({
      ok: true,
      tool: 'get_error_metrics',
      detail: 'x'.repeat(8100),
    })
    chatCompletionMock.mockResolvedValueOnce({
      choices: [
        {
          message: {
            role: 'assistant',
            content: null,
            tool_calls: [
              {
                id: 'call_large_result',
                type: 'function',
                function: { name: 'get_error_metrics', arguments: '{}' },
              },
            ],
          },
        },
      ],
    })

    const response = await POST(makeRequest())

    expect(response.status).toBe(502)
    expect(executeAdminDiagnosticToolMock).toHaveBeenCalledTimes(1)
    expect(chatCompletionMock).toHaveBeenCalledTimes(1)
  })

  it('rejects an oversized streamed body when Content-Length is missing or understated', async () => {
    const oversized = { question: 'x'.repeat(4100) }

    const missingLength = await POST(makeRequest(oversized))
    const understatedLength = await POST(makeRequest(oversized, { 'content-length': '1' }))

    expect(missingLength.status).toBe(413)
    expect(understatedLength.status).toBe(413)
    expect(chatCompletionMock).not.toHaveBeenCalled()
    expect(executeAdminDiagnosticToolMock).not.toHaveBeenCalled()
  })

  it('does not call the assistant or diagnostic tools for cross-site requests', async () => {
    const response = await POST(makeRequest({}, { 'sec-fetch-site': 'cross-site' }))

    expect(response.status).toBe(403)
    expect(chatCompletionMock).not.toHaveBeenCalled()
    expect(executeAdminDiagnosticToolMock).not.toHaveBeenCalled()
  })

  it('blocks an unauthenticated caller before rate limiting or diagnostics', async () => {
    requireAdminMock.mockResolvedValueOnce({ ok: false, error: 'غير مصرح' })

    const response = await POST(makeRequest())

    expect(response.status).toBe(403)
    expect(checkRateLimitMock).not.toHaveBeenCalled()
    expect(chatCompletionMock).not.toHaveBeenCalled()
    expect(executeAdminDiagnosticToolMock).not.toHaveBeenCalled()
  })
})
