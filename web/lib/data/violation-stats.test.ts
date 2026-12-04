import { describe, expect, it } from 'vitest'
import { buildViolationStats } from './violation-stats'

describe('buildViolationStats', () => {
  it('marks a failed read as unavailable instead of reporting zero violations', () => {
    expect(buildViolationStats(null, true)).toEqual({
      available: false,
      total: 0,
      weighted: 0,
      nextThreshold: null,
    })
  })

  it('treats a successful empty result as zero violations', () => {
    expect(buildViolationStats([], false)).toEqual({
      available: true,
      total: 0,
      weighted: 0,
      nextThreshold: { at: 3, level: 'تحذير' },
    })
  })

  it('weights valid reports twice and rejected reviews once', () => {
    expect(
      buildViolationStats(
        [
          { event_type: 'report_valid' },
          { event_type: 'review_rejected' },
          { event_type: 'report_valid' },
        ],
        false,
      ),
    ).toEqual({
      available: true,
      total: 3,
      weighted: 5,
      nextThreshold: { at: 6, level: 'تقييد' },
    })
  })

  it('moves through thresholds and removes the next threshold at ten points', () => {
    const warningThreshold = buildViolationStats(
      Array.from({ length: 3 }, () => ({ event_type: 'report_valid' })),
      false,
    )
    expect(warningThreshold.nextThreshold).toEqual({ at: 10, level: 'حظر' })

    const noThreshold = buildViolationStats(
      Array.from({ length: 5 }, () => ({ event_type: 'report_valid' })),
      false,
    )
    expect(noThreshold.nextThreshold).toBeNull()
  })
})
