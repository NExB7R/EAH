import { describe, expect, it } from 'vitest'
import { buildActiveOfferScheduleFilter } from './offer-schedule'

describe('active offer schedule filter', () => {
  it('accepts open start/end boundaries and enforces both time bounds in one OR tree', () => {
    const now = '2026-12-06T18:00:00.000Z'

    expect(buildActiveOfferScheduleFilter(now)).toBe(
      [
        'and(starts_at.is.null,ends_at.is.null)',
        `and(starts_at.is.null,ends_at.gt.${now})`,
        `and(starts_at.lte.${now},ends_at.is.null)`,
        `and(starts_at.lte.${now},ends_at.gt.${now})`,
      ].join(','),
    )
  })

  it('uses an inclusive start and an exclusive end boundary', () => {
    const now = '2026-12-06T18:00:00.000Z'
    const filter = buildActiveOfferScheduleFilter(now)

    expect(filter).toContain(`starts_at.lte.${now}`)
    expect(filter).toContain(`ends_at.gt.${now}`)
    expect(filter).not.toContain(`starts_at.lt.${now}`)
    expect(filter).not.toContain(`ends_at.gte.${now}`)
  })
})
