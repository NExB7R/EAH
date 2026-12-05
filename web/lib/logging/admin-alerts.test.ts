import { describe, expect, it } from 'vitest'
import { buildAdminErrorAlert } from './admin-alerts'

describe('admin error alerts', () => {
  it('creates a generic critical alert without copying error content', () => {
    const alert = buildAdminErrorAlert('critical')
    expect(alert?.title).toContain('حرج')
    expect(alert?.deepLink).toContain('severity=critical')
    expect(JSON.stringify(alert)).not.toContain('password')
  })

  it('does not notify the admin for low or medium events', () => {
    expect(buildAdminErrorAlert('low')).toBeNull()
    expect(buildAdminErrorAlert('medium')).toBeNull()
  })
})
