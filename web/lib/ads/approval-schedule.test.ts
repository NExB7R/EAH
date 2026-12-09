import { describe, expect, it } from 'vitest'
import { resolveAdApprovalSchedule } from './approval-schedule'

const NOW = new Date('2026-12-07T12:00:00.000Z')

describe('resolveAdApprovalSchedule', () => {
  it('preserves the start and end dates already requested by the advertiser', () => {
    const result = resolveAdApprovalSchedule({
      existingStart: '2026-12-10T14:00:00.000Z',
      existingEnd: '2026-12-17T14:00:00.000Z',
      now: NOW,
    })

    expect(result?.startsAt.toISOString()).toBe('2026-12-10T14:00:00.000Z')
    expect(result?.endsAt?.toISOString()).toBe('2026-12-17T14:00:00.000Z')
  })

  it('uses explicit admin schedule overrides in Cairo local time', () => {
    const result = resolveAdApprovalSchedule({
      requestedStart: '2026-12-11T16:30',
      requestedEnd: '2026-12-18T16:30',
      existingStart: '2026-12-10T14:00:00.000Z',
      existingEnd: '2026-12-17T14:00:00.000Z',
      now: NOW,
    })

    expect(result?.startsAt.toISOString()).toBe('2026-12-11T14:30:00.000Z')
    expect(result?.endsAt?.toISOString()).toBe('2026-12-18T14:30:00.000Z')
  })

  it('defaults to now only when the advertiser did not submit a start date', () => {
    const result = resolveAdApprovalSchedule({ now: NOW })

    expect(result?.startsAt.toISOString()).toBe(NOW.toISOString())
    expect(result?.endsAt).toBeNull()
  })

  it('allows the admin to extend a paused ad whose previous end date expired', () => {
    const result = resolveAdApprovalSchedule({
      requestedEnd: '2026-12-20T16:00',
      existingStart: '2026-12-01T12:00:00.000Z',
      existingEnd: '2026-12-05T12:00:00.000Z',
      now: NOW,
    })

    expect(result?.startsAt.toISOString()).toBe('2026-12-01T12:00:00.000Z')
    expect(result?.endsAt?.toISOString()).toBe('2026-12-20T14:00:00.000Z')
  })

  it('rejects an end date before the final start date', () => {
    expect(resolveAdApprovalSchedule({
      requestedStart: '2026-12-12T12:00',
      requestedEnd: '2026-12-11T12:00',
      now: NOW,
    })).toBeNull()
  })

  it('rejects an expired end date and invalid stored timestamps', () => {
    expect(resolveAdApprovalSchedule({
      existingStart: '2026-12-01T12:00:00.000Z',
      existingEnd: '2026-12-05T12:00:00.000Z',
      now: NOW,
    })).toBeNull()

    expect(resolveAdApprovalSchedule({
      existingStart: 'not-a-date',
      now: NOW,
    })).toBeNull()
  })
})
