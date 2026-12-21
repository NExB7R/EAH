import { describe, expect, it } from 'vitest'
import {
  SEASONAL_EDITION_CATALOG,
  SEASONAL_EDITION_IDS,
  isSeasonalEdition,
  normalizeSeasonalEditionMode,
  resolveSeasonalEdition,
} from './seasonal-edition'

describe('resolveSeasonalEdition', () => {
  it('honors inclusive Cairo-local start and end dates for every edition', () => {
    for (const id of SEASONAL_EDITION_IDS) {
      const meta = SEASONAL_EDITION_CATALOG[id]
      const start = new Date(`${meta.startDate}T12:00:00.000Z`)
      const end = new Date(`${meta.endDate}T12:00:00.000Z`)
      const beforeStart = new Date(start)
      const afterEnd = new Date(end)
      beforeStart.setUTCDate(beforeStart.getUTCDate() - 1)
      afterEnd.setUTCDate(afterEnd.getUTCDate() + 1)

      expect(resolveSeasonalEdition({ now: start }).edition).toBe(id)
      expect(resolveSeasonalEdition({ now: end }).edition).toBe(id)
      expect(resolveSeasonalEdition({ now: beforeStart }).edition).not.toBe(id)
      expect(resolveSeasonalEdition({ now: afterEnd }).edition).not.toBe(id)
    }
  })

  it('uses Cairo-local dates for all automatic Egyptian seasonal windows', () => {
    expect(resolveSeasonalEdition({ now: new Date('2026-12-21T12:00:00.000Z') }).edition).toBe(
      'christmas-newyear-2027',
    )
    expect(resolveSeasonalEdition({ now: new Date('2027-01-07T18:00:00.000Z') }).edition).toBe(
      'christmas-newyear-2027',
    )
    expect(resolveSeasonalEdition({ now: new Date('2027-02-07T22:30:00.000Z') }).edition).toBe(
      'ramadan-2027',
    )
    expect(resolveSeasonalEdition({ now: new Date('2027-03-09T22:30:00.000Z') }).edition).toBe(
      'eid-fitr-2027',
    )
    expect(resolveSeasonalEdition({ now: new Date('2027-03-13T12:00:00.000Z') }).edition).toBeNull()
    expect(resolveSeasonalEdition({ now: new Date('2027-05-03T10:00:00.000Z') }).edition).toBe(
      'sham-nessim-2027',
    )
    expect(resolveSeasonalEdition({ now: new Date('2027-05-16T10:00:00.000Z') }).edition).toBe(
      'eid-adha-2027',
    )
    expect(resolveSeasonalEdition({ now: new Date('2027-08-14T10:00:00.000Z') }).edition).toBe(
      'mawlid-2027',
    )
    expect(resolveSeasonalEdition({ now: new Date('2027-09-20T10:00:00.000Z') }).edition).toBe(
      'back-to-school-2027',
    )
  })

  it('supports an explicit off switch and manual edition overrides', () => {
    const dateOutsideCampaigns = new Date('2027-04-10T12:00:00.000Z')
    expect(resolveSeasonalEdition({ now: dateOutsideCampaigns, mode: 'off' }).edition).toBeNull()
    for (const id of SEASONAL_EDITION_IDS) {
      expect(resolveSeasonalEdition({ now: dateOutsideCampaigns, mode: id })).toEqual({
        edition: id,
        isPreview: false,
      })
    }
  })

  it('allows campaign preview only for a verified super-admin', () => {
    const preview = {
      now: new Date('2027-04-10T12:00:00.000Z'),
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

  it('authorizes all seven campaign previews only for a verified super-admin', () => {
    for (const id of SEASONAL_EDITION_IDS) {
      expect(resolveSeasonalEdition({ preview: id, role: 'super_admin' })).toEqual({
        edition: id,
        isPreview: true,
      })
      for (const role of ['customer', 'merchant', null]) {
        expect(resolveSeasonalEdition({ preview: id, role, mode: 'off' })).toEqual({
          edition: null,
          isPreview: false,
        })
      }
    }

    expect(
      resolveSeasonalEdition({
        preview: 'not-a-seasonal-edition',
        role: 'super_admin',
        mode: 'off',
      }),
    ).toEqual({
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

  it('keeps seasonal accents inside the approved EAH brand palette', () => {
    const approvedAccents = new Set([
      '#9d4edd',
      '#a855f7',
      '#c77dff',
      '#e8c79a',
      '#f5d9a7',
    ])

    for (const id of SEASONAL_EDITION_IDS) {
      expect(approvedAccents.has(SEASONAL_EDITION_CATALOG[id].accent.toLowerCase())).toBe(true)
    }
  })

  it('keeps all seasonal campaign copy in Arabic without English words', () => {
    for (const id of SEASONAL_EDITION_IDS) {
      const meta = SEASONAL_EDITION_CATALOG[id]
      const copy = [
        meta.label,
        meta.shortLabel,
        meta.eyebrow,
        meta.title,
        meta.description,
        meta.primaryCta,
        meta.secondaryCta,
        meta.dateHint,
      ].join(' ')

      expect(copy).not.toMatch(/[A-Za-z]/)
    }
  })

  it('keeps complete metadata for every Egyptian seasonal edition', () => {
    for (const id of SEASONAL_EDITION_IDS) {
      expect(isSeasonalEdition(id)).toBe(true)
      const meta = SEASONAL_EDITION_CATALOG[id]
      expect(meta.title.length).toBeGreaterThan(5)
      expect(meta.startDate <= meta.endDate).toBe(true)
    }
    expect(normalizeSeasonalEditionMode('off')).toBe('off')
    expect(normalizeSeasonalEditionMode('ramadan-2027')).toBe('ramadan-2027')
    expect(normalizeSeasonalEditionMode('invalid')).toBe('auto')
  })
})
