import { describe, expect, it } from 'vitest'
import { buildStandingEventsResult } from './standing-events'

describe('buildStandingEventsResult', () => {
  it('marks a failed read as unavailable instead of an empty history', () => {
    expect(buildStandingEventsResult(null, true)).toEqual({
      available: false,
      events: [],
    })
  })

  it('treats a successful empty result as an empty history', () => {
    expect(buildStandingEventsResult([], false)).toEqual({
      available: true,
      events: [],
    })
  })

  it('maps the administrator display name from the related row', () => {
    const result = buildStandingEventsResult(
      [
        {
          id: 'event-1',
          action: 'warn',
          previous_standing: 'good',
          new_standing: 'warning',
          reason: 'سبب الاختبار',
          expires_at: null,
          created_at: '2026-12-04T10:00:00.000Z',
          admin: { display_name: 'مسؤول' },
        },
      ],
      false,
    )

    expect(result).toMatchObject({
      available: true,
      events: [{ id: 'event-1', admin_name: 'مسؤول', action: 'warn' }],
    })
  })

  it('uses the neutral admin label when the relation is missing', () => {
    const result = buildStandingEventsResult(
      [
        {
          id: 'event-2',
          action: 'auto_expire',
          previous_standing: 'restricted',
          new_standing: 'good',
          reason: null,
          expires_at: null,
          created_at: '2026-12-04T10:00:00.000Z',
          admin: null,
        },
      ],
      false,
    )

    expect(result.events[0]?.admin_name).toBe('الإدارة')
  })
})
