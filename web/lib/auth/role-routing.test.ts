import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { getRedirectForRole, getSafePostAuthRedirect } from './role-routing'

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

 
describe('safe post-authentication redirect', () => {
  it('preserves a local account destination including query and hash', () => {
    expect(getSafePostAuthRedirect('/account/updates?tab=latest#release')).toBe(
      '/account/updates?tab=latest#release',
    )
  })

  it('uses the homepage when no valid local destination is supplied', () => {
    for (const value of [undefined, null, '', 'account/updates', 'https://example.com/path']) {
      expect(getSafePostAuthRedirect(value)).toBe('/')
    }
  })

  it('rejects protocol-relative and malformed external destinations', () => {
    for (const value of ['//example.com/path', '///example.com/path', '/\\example.com/path']) {
      expect(getSafePostAuthRedirect(value)).toBe('/')
    }
  })

  it('rejects encoded path separators and backslashes', () => {
    for (const value of ['/%2f%2fevil.example', '/%5cevil.example', '/account/%5c%5cevil']) {
      expect(getSafePostAuthRedirect(value)).toBe('/')
    }
  })

  it('rejects auth routes to avoid redirect loops', () => {
    for (const value of ['/auth', '/auth?next=/account/updates', '/AUTH/recover']) {
      expect(getSafePostAuthRedirect(value)).toBe('/')
    }
  })

  it('rejects control characters without losing legitimate local paths', () => {
    expect(getSafePostAuthRedirect('/account/updates\r\nLocation: https://example.com')).toBe('/')
    expect(getSafePostAuthRedirect('/account/updates')).toBe('/account/updates')
  })
})


describe('post-auth redirect integration', () => {
  it('uses the safe local destination for both successful login and signup', () => {
    const actionsSource = readFileSync(resolve(process.cwd(), 'app/auth/actions.ts'), 'utf8')
    const safeRedirects =
      actionsSource.match(/getSafePostAuthRedirect\(str\(formData,\s*'next'\)\)/g) ?? []

    expect(safeRedirects).toHaveLength(2)
    expect(actionsSource).toContain(
      "redirect: signUpData.session ? getSafePostAuthRedirect(str(formData, 'next')) : '/',",
    )
  })
})
