import { describe, expect, it } from 'vitest'
import { rotateMarqueeItems, uniqueById } from './marquee-rotation'

type Item = { id: string; name: string }

describe('marquee rotation', () => {
  it('removes repeated IDs and keeps the first source record', () => {
    const first: Item = { id: 'a', name: 'first' }
    const duplicate: Item = { id: 'a', name: 'duplicate' }
    const second: Item = { id: 'b', name: 'second' }

    expect(uniqueById([first, duplicate, second])).toEqual([first, second])
  })

  it('never places the same replacement in two visible slots', () => {
    const visible: Item[] = [
      { id: 'a', name: 'A' },
      { id: 'b', name: 'B' },
      { id: 'c', name: 'C' },
      { id: 'd', name: 'D' },
    ]
    const pool: Item[] = [
      ...visible,
      { id: 'e', name: 'E' },
      { id: 'f', name: 'F' },
      { id: 'f', name: 'duplicate F' },
    ]

    const next = rotateMarqueeItems(visible, pool, 2, () => 0.4)
    const ids = next.map((item) => item.id)

    expect(new Set(ids).size).toBe(ids.length)
    expect(next.filter((item) => item.id === 'e' || item.id === 'f')).toHaveLength(2)
  })

  it('does not rotate when every activity is already visible', () => {
    const visible: Item[] = [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }]
    expect(rotateMarqueeItems(visible, visible, 2)).toEqual(visible)
  })

  it('uses only the number of unique replacement candidates available', () => {
    const visible: Item[] = [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }]
    const pool: Item[] = [...visible, { id: 'c', name: 'C' }, { id: 'c', name: 'duplicate C' }]

    const next = rotateMarqueeItems(visible, pool, 2, () => 0.2)
    expect(next.map((item) => item.id).sort()).toEqual(['a', 'c'])
  })
})
