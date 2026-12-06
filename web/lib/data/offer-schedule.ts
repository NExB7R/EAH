/**
 * One PostgREST logic tree for an offer that has started and has not expired.
 * A missing start/end is treated as an open boundary; invalid values fail closed
 * naturally because they match none of the timestamp comparisons.
 */
export function buildActiveOfferScheduleFilter(nowIso: string): string {
  return [
    'and(starts_at.is.null,ends_at.is.null)',
    `and(starts_at.is.null,ends_at.gt.${nowIso})`,
    `and(starts_at.lte.${nowIso},ends_at.is.null)`,
    `and(starts_at.lte.${nowIso},ends_at.gt.${nowIso})`,
  ].join(',')
}
