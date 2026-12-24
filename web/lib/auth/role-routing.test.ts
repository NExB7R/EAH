import { describe, expect, it } from 'vitest'
import { getRedirectForRole } from './role-routing'

describe('role-aware account updates route', () => {
  it('allows every registered role to read the shared updates page', () => {
    for (const role of ['super_admin', 'merchant', 'customer'] as const) {
      expect(getRedirectForRole(role, '/account/updates')).toBeNull()
    }
  })

  it('allows nested update routes for the super admin only', () => {
    expect(getRedirectForRole('super_admin', '/account/updates/2026')).toBeNull()
    expect(getRedirectForRole('merchant', '/account/updates/2026')).toBeNull()
    expect(getRedirectForRole('customer', '/account/updates/2026')).toBeNull()
  })

  it('keeps other super-admin account pages behind the admin area', () => {
    expect(getRedirectForRole('super_admin', '/account/orders')).toBe('/admin')
    expect(getRedirectForRole('super_admin', '/account/notifications')).toBe('/admin')
  })

  it('keeps existing profile editing access for the super admin', () => {
    expect(getRedirectForRole('super_admin', '/account/edit')).toBeNull()
    expect(getRedirectForRole('super_admin', '/account/edit/avatar')).toBeNull()
  })

  it('keeps customer and merchant restrictions unchanged', () => {
    expect(getRedirectForRole('customer', '/merchant/dashboard')).toBe('/merchant/apply')
    expect(getRedirectForRole('merchant', '/account/orders')).toBeNull()
  })
})
