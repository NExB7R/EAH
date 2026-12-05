import { describe, expect, it } from 'vitest'
import { buildAdminHealthAlert } from './admin-health-alerts'

describe('admin scheduled health alerts', () => {
  it('does not notify for healthy checks', () => {
    expect(buildAdminHealthAlert('db-connection', 'ok')).toBeNull()
  })

  it('uses static check labels and safe review guidance', () => {
    const alert = buildAdminHealthAlert('critical-tables', 'error')
    expect(alert?.title).toContain('الجداول')
    expect(alert?.body).toContain('لم ينفذ النظام أي تعديل تلقائي')
    expect(alert?.body).not.toContain('stack')
  })

  it('does not reflect untrusted identifiers or messages in alert content', () => {
    const alert = buildAdminHealthAlert('user-controlled <script>', 'warning')
    expect(alert?.title).toBe('مراجعة مطلوبة: أحد فحوصات النظام')
    expect(alert?.body).not.toContain('<script>')
  })
})
