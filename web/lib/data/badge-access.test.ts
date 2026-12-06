import { describe, expect, it } from 'vitest'
import { canReadBadgeTarget } from './badge-access'

describe('canReadBadgeTarget', () => {
  it('allows a signed-in user to read their own badges', () => {
    expect(canReadBadgeTarget('user-1', 'user-1', null, true)).toBe(true)
  })

  it('allows another user only when the role query confirms super_admin', () => {
    expect(canReadBadgeTarget('admin-1', 'user-1', 'super_admin', false)).toBe(true)
    expect(canReadBadgeTarget('admin-1', 'user-1', 'merchant', false)).toBe(false)
    expect(canReadBadgeTarget('admin-1', 'user-1', 'customer', false)).toBe(false)
  })

  it('never trusts partial role data when the role query reports an error', () => {
    expect(canReadBadgeTarget('admin-1', 'user-1', 'super_admin', true)).toBe(false)
  })

  it('denies anonymous or missing viewers', () => {
    expect(canReadBadgeTarget(null, 'user-1', 'super_admin', false)).toBe(false)
  })
})
