import { describe, expect, it } from 'vitest'
import {
  canOfferHealthRepair,
  getBusinessIdsMissingPrimaryBranch,
  getHealthCheckNextStep,
  isOperationalHealthBusinessSlug,
} from './health-check-utils'

describe('health-check business scope', () => {
  it('excludes historical QA and demo records', () => {
    expect(isOperationalHealthBusinessSlug('qa-test-legacy')).toBe(false)
    expect(isOperationalHealthBusinessSlug('eah-qa-test-legacy')).toBe(false)
    expect(isOperationalHealthBusinessSlug('demo-business')).toBe(false)
    expect(isOperationalHealthBusinessSlug('Shibin-cafe')).toBe(true)
  })

  it('does not mark QA/demo activities for primary-branch repair', () => {
    const businesses = [
      { id: 'live-missing', slug: 'live-cafe' },
      { id: 'live-has', slug: 'live-pharmacy' },
      { id: 'qa-legacy', slug: 'qa-test-cafe' },
      { id: 'qa-current', slug: 'eah-qa-test-cafe' },
      { id: 'demo', slug: 'demo-cafe' },
    ]
    expect(getBusinessIdsMissingPrimaryBranch(businesses, ['live-has'])).toEqual(['live-missing'])
  })

  it('ignores null primary-branch IDs safely', () => {
    expect(getBusinessIdsMissingPrimaryBranch([{ id: 'live', slug: 'live-cafe' }], [null])).toEqual(['live'])
  })
})

describe('health-check safety guidance', () => {
  it('keeps all existing data-changing health fixes disabled', () => {
    for (const id of ['published-without-branch', 'orphan-branches', 'stale-orders']) {
      expect(canOfferHealthRepair({ id, status: 'warning', fixable: true })).toBe(false)
    }
    expect(canOfferHealthRepair({ id: 'critical-triggers', status: 'error', fixable: true })).toBe(false)
  })

  it('gives non-developers a safe, specific next step for risky findings', () => {
    expect(getHealthCheckNextStep('stale-orders')).toContain('مرور 24 ساعة وحده لا يعني')
    expect(getHealthCheckNextStep('orphan-branches')).toContain('لا تحذف السجل')
    expect(getHealthCheckNextStep('published-without-branch')).toContain('لا نستخدم عنوانًا افتراضيًا')
  })

  it('does not invent an automatic fix for an unknown health check', () => {
    expect(getHealthCheckNextStep('unmapped-check')).toContain('لم نستطع تحديد خطوة آمنة')
  })
})
