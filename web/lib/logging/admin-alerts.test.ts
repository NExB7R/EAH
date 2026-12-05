import { describe, expect, it } from 'vitest'
import { buildAdminErrorAlert } from './admin-alerts'

describe('admin error alerts', () => {
  it('directs critical incidents to the incident-specific AI analysis', () => {
    const alert = buildAdminErrorAlert('critical')
    expect(alert?.title).toContain('حرج')
    expect(alert?.deepLink).toContain('severity=critical')
    expect(alert?.body).toContain('تحليل وشرح الحل بالذكاء الاصطناعي')
    expect(alert?.body).toContain('لم ينفّذ النظام أي تعديل تلقائي')
    expect(JSON.stringify(alert)).not.toContain('password')
  })

  it('does not notify the admin for low or medium events', () => {
    expect(buildAdminErrorAlert('low')).toBeNull()
    expect(buildAdminErrorAlert('medium')).toBeNull()
  })
})
