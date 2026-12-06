import { describe, expect, it } from 'vitest'
import { normalizeAppRole, settledCount, settledData } from './session-core'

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

describe('settledData', () => {
  it('returns data from a fulfilled query with no error', () => {
    expect(
      settledData({
        status: 'fulfilled',
        value: { data: { id: 'row-1' }, error: null },
      }),
    ).toEqual({ id: 'row-1' })
  })

  it('returns null for a rejected query', () => {
    expect(settledData({ status: 'rejected', reason: new Error('network') })).toBeNull()
  })

  it('rejects partial data when the Supabase response also contains an error', () => {
    expect(
      settledData({
        status: 'fulfilled',
        value: { data: { role: 'super_admin' }, error: new Error('permission denied') },
      }),
    ).toBeNull()
  })

  it('preserves a successful empty result as null', () => {
    expect(
      settledData({
        status: 'fulfilled',
        value: { data: null, error: null },
      }),
    ).toBeNull()
  })
})

describe('settledCount', () => {
  it('returns a successful exact count', () => {
    expect(
      settledCount({
        status: 'fulfilled',
        value: { count: 4, error: null },
      }),
    ).toBe(4)
  })

  it('defaults to zero when the count read rejects or returns an error', () => {
    expect(
      settledCount({ status: 'rejected', reason: new Error('network') }),
    ).toBe(0)
    expect(
      settledCount({
        status: 'fulfilled',
        value: { count: 4, error: new Error('permission denied') },
      }),
    ).toBe(0)
  })

  it('normalizes a successful null count to zero', () => {
    expect(
      settledCount({
        status: 'fulfilled',
        value: { count: null, error: null },
      }),
    ).toBe(0)
  })
})
