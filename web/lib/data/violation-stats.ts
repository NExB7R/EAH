export type ViolationStats = {
  available: boolean
  total: number
  weighted: number
  nextThreshold: { at: number; level: string } | null
}

type ViolationEvent = {
  event_type: string
}

export function buildViolationStats(
  events: readonly ViolationEvent[] | null | undefined,
  queryFailed: boolean,
): ViolationStats {
  if (queryFailed) {
    return {
      available: false,
      total: 0,
      weighted: 0,
      nextThreshold: null,
    }
  }

  const rows = events ?? []
  const weighted = rows.reduce(
    (sum, event) => sum + (event.event_type === 'report_valid' ? 2 : 1),
    0,
  )

  let nextThreshold: ViolationStats['nextThreshold'] = null
  if (weighted < 3) nextThreshold = { at: 3, level: 'تحذير' }
  else if (weighted < 6) nextThreshold = { at: 6, level: 'تقييد' }
  else if (weighted < 10) nextThreshold = { at: 10, level: 'حظر' }

  return {
    available: true,
    total: rows.length,
    weighted,
    nextThreshold,
  }
}
