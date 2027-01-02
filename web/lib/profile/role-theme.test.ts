import { describe, expect, it } from 'vitest'
import { BADGE_META, ROLE_THEME } from './role-theme'

describe('EAH product role terminology', () => {
  it('keeps the approved Arabic labels aligned with stable role keys', () => {
    expect(ROLE_THEME.super_admin.label).toBe('الإدارة')
    expect(ROLE_THEME.merchant.label).toBe('صاحب النشاط')
    expect(ROLE_THEME.customer.label).toBe('المستخدم')
  })

  it('uses the activity-owner label for the merchant profile badge', () => {
    expect(BADGE_META.merchant.label).toBe('صاحب النشاط')
  })
})
