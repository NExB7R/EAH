export type HasStableId = { id: string }

/** Keep the first item for each id and preserve the source order. */
export function uniqueById<T extends HasStableId>(items: readonly T[]): T[] {
  const seen = new Set<string>()
  return items.filter((item) => {
    if (seen.has(item.id)) return false
    seen.add(item.id)
    return true
  })
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const target = Math.min(index, Math.max(0, Math.floor(random() * (index + 1))))
    const value = result[index]!
    result[index] = result[target]!
    result[target] = value
  }
  return result
}

/**
 * Replace visible slots with distinct, currently hidden activities.
 * Replacement candidates are sampled without replacement so one activity
 * can never occupy two slots during the same rotation.
 */
export function rotateMarqueeItems<T extends HasStableId>(
  visible: readonly T[],
  pool: readonly T[],
  swapCount = 2,
  random: () => number = Math.random,
): T[] {
  const current = uniqueById(visible)
  const visibleIds = new Set(current.map((item) => item.id))
  const candidates = uniqueById(pool).filter((item) => !visibleIds.has(item.id))
  const count = Math.min(Math.max(0, Math.floor(swapCount)), current.length, candidates.length)

  if (count === 0) return current

  const indexes = shuffle(current.map((_, index) => index), random).slice(0, count)
  const picks = shuffle(candidates, random).slice(0, count)
  const next = [...current]

  indexes.forEach((index, pickIndex) => {
    const pick = picks[pickIndex]
    if (pick) next[index] = pick
  })

  return next
}
