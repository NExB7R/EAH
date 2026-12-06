import { describe, expect, it } from 'vitest'
import { normalizeAppRole, settledValue } from './session-core'

describe('normalizeAppRole', () => {
  it.each([
    ['super_admin', 'super_admin'],
    ['merchant', 'merchant'],
    ['customer', 'customer'],
    ['admin', 'customer'],
    ['guest', 'customer'],
    ['unknown', 'customer'],
    [null, 'customer'],
    [undefined, 'customer'],
    [7, 'customer'],
  ])('accepts only a canonical stored role (%s)', (value, expected) => {
    expect(normalizeAppRole(value)).toBe(expected)
  })
})

describe('settledValue', () => {
  it('returns a fulfilled read value', () => {
    expect(settledValue({ status: 'fulfilled', value: { count: 3 } })).toEqual({ count: 3 })
  })

  it('returns null for a rejected optional read', () => {
    expect(settledValue({ status: 'rejected', reason: new Error('network') })).toBeNull()
  })
})
