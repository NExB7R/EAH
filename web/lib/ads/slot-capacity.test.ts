import { describe, expect, it } from 'vitest'
import { getAdServingLimit } from './slot-capacity'

describe('getAdServingLimit', () => {
  it('uses the live slot capacity when the caller does not override it', () => {
    expect(getAdServingLimit(undefined, 3)).toBe(3)
    expect(getAdServingLimit(undefined, 2)).toBe(2)
    expect(getAdServingLimit(undefined, 1)).toBe(1)
  })

  it('allows a caller to request a smaller number without exceeding the slot cap', () => {
    expect(getAdServingLimit(1, 3)).toBe(1)
    expect(getAdServingLimit(2, 3)).toBe(2)
    expect(getAdServingLimit(8, 3)).toBe(3)
  })

  it('clamps invalid database capacity to a safe single placement', () => {
    expect(getAdServingLimit(undefined, 0)).toBe(1)
    expect(getAdServingLimit(undefined, Number.NaN)).toBe(1)
    expect(getAdServingLimit(undefined, -4)).toBe(1)
  })

  it('uses a conservative default for invalid caller overrides', () => {
    expect(getAdServingLimit(Number.NaN, 5)).toBe(3)
    expect(getAdServingLimit(1.5, 5)).toBe(3)
  })
})
