import { describe, expect, it, vi } from 'vitest'
import { mapSlotInventory } from './slot-inventory'

describe('mapSlotInventory', () => {
  it('preserves a successful empty inventory as an empty result', () => {
    expect(mapSlotInventory({ data: null, error: null }, (row) => row)).toEqual({
      ok: true,
      data: [],
    })
  })

  it('marks a failed inventory query unavailable instead of empty', () => {
    expect(
      mapSlotInventory(
        { data: [{ id: 'slot-1' }], error: new Error('permission denied') },
        (row) => row,
      ),
    ).toEqual({ ok: false })
  })

  it('normalizes records only when the query succeeds', () => {
    const mapper = vi.fn((row: { id: string; price: string }) => ({
      id: row.id,
      price: Number(row.price),
    }))
    const result = mapSlotInventory(
      { data: [{ id: 'slot-1', price: '125.5' }], error: null },
      mapper,
    )

    expect(result).toEqual({ ok: true, data: [{ id: 'slot-1', price: 125.5 }] })
    expect(mapper).toHaveBeenCalledTimes(1)
  })
})
