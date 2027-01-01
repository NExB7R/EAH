import { describe, expect, it } from 'vitest'
import {
  buildAdminAdvisorMessages,
  buildAdminAdvisorSnapshot,
  sanitizeAdminIncident,
} from './admin-diagnostics'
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
        {
          id: 'ok',
          label: 'قاعدة البيانات',
          status: 'ok',
          message: 'متصلة',
          details: 'private detail',
        },
        {
          id: 'warn',
          label: 'فحص آمن',
          status: 'warning',
          message:
            'يحتاج مراجعة token=private-token +201012345678 f18a2d4c-6b90-4e12-9a34-bc56d78e9012 https://internal.example/private',
          details: 'secret detail',
        },
      ],
    }
    const summary: HealthSummary = {
      available: true,
      topPathsAvailable: true,
      last24h: 3,
      last7d: 8,
      unresolved: 2,
      critical24h: 1,
      topPaths: [{ path: '/private-path', count: 4 }],
    }

    const snapshot = buildAdminAdvisorSnapshot(health, summary)
    expect(snapshot.findings).toHaveLength(1)
    expect(snapshot.findings[0]).toMatchObject({ name: 'فحص آمن', status: 'warning' })
    expect(snapshot.findings[0]?.message).toContain('يحتاج مراجعة')
    expect(JSON.stringify(snapshot)).not.toContain('private detail')
    expect(JSON.stringify(snapshot)).not.toContain('secret detail')
    expect(JSON.stringify(snapshot)).not.toContain('/private-path')
    const safeFindings = JSON.stringify(snapshot.findings)
    expect(safeFindings).not.toContain('private-token')
    expect(safeFindings).not.toContain('+201012345678')
    expect(safeFindings).not.toContain('f18a2d4c-6b90-4e12-9a34-bc56d78e9012')
    expect(safeFindings).not.toContain('https://internal.example')
  })

  it('preserves unavailable metrics instead of inventing zero counts for the advisor', () => {
    const health: HealthChecksResult = {
      timestamp: '2026-12-05T12:00:00.000Z',
      totalChecks: 1,
      okCount: 0,
      warnCount: 1,
      errCount: 0,
      checks: [
        { id: 'database', label: 'قاعدة البيانات', status: 'warning', message: 'تعذر التحقق' },
      ],
    }
    const summary: HealthSummary = {
      available: false,
      topPathsAvailable: false,
      last24h: null,
      last7d: null,
      unresolved: null,
      critical24h: null,
      topPaths: [],
    }

    const snapshot = buildAdminAdvisorSnapshot(health, summary)
    expect(snapshot.errors).toEqual({
      available: false,
      last24h: null,
      last7d: null,
      unresolved: null,
      critical24h: null,
    })
  })

  it('locks the model to read-only advice and sends no tools or chat history', () => {
    const health: HealthChecksResult = {
      timestamp: '2026-12-05T12:00:00.000Z',
      totalChecks: 0,
      okCount: 0,
      warnCount: 0,
      errCount: 0,
      checks: [],
    }
    const summary: HealthSummary = {
      available: true,
      topPathsAvailable: true,
      last24h: 0,
      last7d: 0,
      unresolved: 0,
      critical24h: 0,
      topPaths: [],
    }
    const messages = buildAdminAdvisorMessages(
      buildAdminAdvisorSnapshot(health, summary),
      'حلل الحالة',
    )
    expect(messages).toHaveLength(2)
    expect(messages[0]?.content ?? '').toContain('get_health_snapshot')
    expect(messages[0]?.content ?? '').toContain('get_error_metrics')
    expect(messages[0]?.content ?? '').toContain('get_recent_incidents')
    expect(messages[0]?.content ?? '').toContain('بحد أقصى ثلاثة استدعاءات')
    expect(messages[0]?.content ?? '').toContain('لا تنشئ أسماء أدوات جديدة')
    expect(messages[0]?.content ?? '').toContain('لا تملك صلاحية تنفيذ')
    expect(messages[1]?.content ?? '').toContain('حلل الحالة')
    expect(messages.some((message) => message.role === 'tool')).toBe(false)
  })
})

describe('admin incident sanitization', () => {
  it('removes contact details, secrets, URLs and network addresses before model context', () => {
    const incident = sanitizeAdminIncident({
      severity: 'critical',
      source: 'api',
      message:
        'Failed for test@example.invalid +201012345678 token=private-secret Bearer abc.def https://internal.example/path 10.0.0.8',
      createdAt: '2026-12-05T12:00:00.000Z',
      resolved: false,
    })
    const safe = JSON.stringify(incident)
    expect(safe).not.toContain('test@example.invalid')
    expect(safe).not.toContain('+201012345678')
    expect(safe).not.toContain('private-secret')
    expect(safe).not.toContain('abc.def')
    expect(safe).not.toContain('https://internal.example')
    expect(safe).not.toContain('10.0.0.8')
    expect(incident.severity).toBe('critical')
    expect(incident.source).toBe('api')
  })

  it('normalizes unexpected severity and source values', () => {
    const incident = sanitizeAdminIncident({
      severity: 'unexpected',
      source: 'untrusted',
      message: 'A safe diagnostic message',
      createdAt: '2026-12-05T12:00:00.000Z',
      resolved: true,
    })
    expect(incident.severity).toBe('medium')
    expect(incident.source).toBe('unknown')
  })
})

describe('admin incident identifier redaction', () => {
  it('removes UUIDs and explicitly labelled record identifiers embedded in messages', () => {
    const uuid = 'f18a2d4c-6b90-4e12-9a34-bc56d78e9012'
    const incident = sanitizeAdminIncident({
      severity: 'high',
      source: 'server',
      message: `user_id=${uuid}, business_id: 1234567890`,
      createdAt: '2026-12-05T12:00:00.000Z',
      resolved: false,
    })
    expect(incident.message).not.toContain(uuid)
    expect(incident.message).not.toContain('1234567890')
    expect(incident.message).toContain('[معرّف محجوب]')
  })
})
