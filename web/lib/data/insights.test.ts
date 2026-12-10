import { describe, expect, it } from 'vitest'
import { hasPublishedMenu } from './insights'

describe('business menu metrics', () => {
  it('requires a published menu record, not merely any business image', () => {
    expect(hasPublishedMenu(1)).toBe(true)
    expect(hasPublishedMenu(0)).toBe(false)
    expect(hasPublishedMenu(null)).toBe(false)
    expect(hasPublishedMenu(Number.NaN)).toBe(false)
  })
})
