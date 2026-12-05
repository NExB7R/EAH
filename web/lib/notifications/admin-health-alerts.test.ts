import { describe, expect, it } from 'vitest'
import { buildAdminHealthAlert } from './admin-health-alerts'

describe('admin scheduled health alerts', () => {
  it('does not notify for healthy checks', () => {
    expect(buildAdminHealthAlert('db-connection', 'ok')).toBeNull()
  })

  it('explains a known issue and provides a safe, non-destructive next step', () => {
    const alert = buildAdminHealthAlert('critical-tables', 'error')
    expect(alert?.title).toContain('الجداول')
    expect(alert?.body).toContain('ماذا تعني:')
    expect(alert?.body).toContain('الخطوة الآمنة:')
    expect(alert?.body).toContain('QA')
    expect(alert?.body).toContain('لم يغيّر النظام أي بيانات')
    expect(alert?.body).not.toContain('stack')
  })

  it('does not reflect untrusted identifiers or messages in alert content', () => {
    const alert = buildAdminHealthAlert('user-controlled <script>', 'warning')
    expect(alert?.title).toBe('مراجعة مطلوبة: أحد فحوصات النظام')
    expect(alert?.body).not.toContain('<script>')
  })

  it('uses the ownership workflow rather than suggesting direct record edits', () => {
    const alert = buildAdminHealthAlert('owner-uniqueness', 'warning')
    expect(alert?.body).toContain('لا تعدل owner_profile_id مباشرة')
    expect(alert?.body).toContain('مسار ربط المالك المعتمد')
  })
})
