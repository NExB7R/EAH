import { describe, expect, it } from 'vitest'
import { resolveSeasonalEdition } from './seasonal-edition'

describe('resolveSeasonalEdition', () => {
  it('uses Cairo-local dates for the automatic Ramadan and Eid windows', () => {
    expect(resolveSeasonalEdition({ now: new Date('2027-02-07T22:30:00.000Z') }).edition).toBe(
      'ramadan-2027',
    )
    expect(resolveSeasonalEdition({ now: new Date('2027-03-09T22:30:00.000Z') }).edition).toBe(
      'eid-fitr-2027',
    )
    expect(resolveSeasonalEdition({ now: new Date('2027-03-13T12:00:00.000Z') }).edition).toBeNull()
  })

  it('supports an explicit off switch and a manual edition override', () => {
    const dateOutsideCampaigns = new Date('2026-12-10T12:00:00.000Z')
    expect(resolveSeasonalEdition({ now: dateOutsideCampaigns, mode: 'off' }).edition).toBeNull()
    expect(
      resolveSeasonalEdition({ now: dateOutsideCampaigns, mode: 'eid-fitr-2027' }).edition,
    ).toBe('eid-fitr-2027')
  })

  it('allows campaign preview only for a verified super-admin', () => {
    const preview = {
      now: new Date('2026-12-10T12:00:00.000Z'),
      preview: 'ramadan-2027',
    }
    expect(resolveSeasonalEdition({ ...preview, role: 'super_admin' })).toEqual({
      edition: 'ramadan-2027',
      isPreview: true,
    })
    expect(resolveSeasonalEdition({ ...preview, role: 'merchant' })).toEqual({
      edition: null,
      isPreview: false,
    })
    expect(resolveSeasonalEdition({ ...preview, role: null })).toEqual({
      edition: null,
      isPreview: false,
    })
  })

  it('ignores unsupported environment override values', () => {
    expect(
      resolveSeasonalEdition({
        now: new Date('2027-02-10T12:00:00.000Z'),
        mode: 'unexpected-value',
      }).edition,
    ).toBeNull()
  })
})
