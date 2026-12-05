import { describe, expect, it } from 'vitest'
import { buildAdminAdvisorMessages, buildAdminAdvisorSnapshot } from './admin-diagnostics'
import type { HealthChecksResult } from '@/lib/data/health-checks'
import type { HealthSummary } from '@/lib/data/health'

describe('admin diagnostics context', () => {
  it('exposes only bounded health findings and aggregate counts', () => {
    const health: HealthChecksResult = {
      timestamp: '2026-12-05T12:00:00.000Z',
      totalChecks: 2,
      okCount: 1,
      warnCount: 1,
      errCount: 0,
      checks: [
        { id: 'ok', label: 'قاعدة البيانات', status: 'ok', message: 'متصلة', details: 'private detail' },
        { id: 'warn', label: 'فحص آمن', status: 'warning', message: 'يحتاج مراجعة', details: 'secret detail' },
      ],
    }
    const summary: HealthSummary = {
      last24h: 3, last7d: 8, unresolved: 2, critical24h: 1,
      topPaths: [{ path: '/private-path', count: 4 }],
    }

    const snapshot = buildAdminAdvisorSnapshot(health, summary)
    expect(snapshot.findings).toEqual([{ name: 'فحص آمن', status: 'warning', message: 'يحتاج مراجعة' }])
    expect(JSON.stringify(snapshot)).not.toContain('private detail')
    expect(JSON.stringify(snapshot)).not.toContain('secret detail')
    expect(JSON.stringify(snapshot)).not.toContain('/private-path')
  })

  it('locks the model to read-only advice and sends no tools or chat history', () => {
    const health: HealthChecksResult = {
      timestamp: '2026-12-05T12:00:00.000Z', totalChecks: 0, okCount: 0, warnCount: 0, errCount: 0, checks: [],
    }
    const summary: HealthSummary = { last24h: 0, last7d: 0, unresolved: 0, critical24h: 0, topPaths: [] }
    const messages = buildAdminAdvisorMessages(buildAdminAdvisorSnapshot(health, summary), 'حلل الحالة')
    expect(messages).toHaveLength(2)
    expect(messages[0]?.content ?? '').toContain('لا تملك صلاحية تنفيذ')
    expect(messages[1]?.content ?? '').toContain('حلل الحالة')
    expect(messages.some((message) => message.role === 'tool')).toBe(false)
  })
})
