import { describe, expect, it } from 'vitest'
import {
  getIndexableAreaDirectories,
  isIndexableAreaDirectory,
  MIN_INDEXABLE_AREA_BUSINESSES,
  PHASE_ONE_LOCAL_SEO_AREAS,
} from './area-directory'

const allowedAreas = ['شبين القناطر', 'طحا نوب']

describe('area directory indexability', () => {
  it('requires an approved locality and enough genuine published activities', () => {
    expect(MIN_INDEXABLE_AREA_BUSINESSES).toBe(5)
    expect(isIndexableAreaDirectory('شبين القناطر', 5, allowedAreas)).toBe(true)
    expect(isIndexableAreaDirectory('طحا نوب', 12, allowedAreas)).toBe(true)
  })

  it('does not index unknown, empty, underfilled, or unavailable areas', () => {
    expect(isIndexableAreaDirectory('منطقة غير معتمدة', 50, allowedAreas)).toBe(false)
    expect(isIndexableAreaDirectory('شبين القناطر', 4, allowedAreas)).toBe(false)
    expect(isIndexableAreaDirectory('شبين القناطر', null, allowedAreas)).toBe(false)
    expect(isIndexableAreaDirectory(' ', 10, allowedAreas)).toBe(false)
  })
})

describe('indexable area directory links', () => {
  it('returns only allowlisted areas with the minimum genuine public inventory', () => {
    expect(
      getIndexableAreaDirectories(
        [
          { area: 'شبين القناطر', count: 8 },
          { area: 'طحا نوب', count: 4 },
          { area: 'منطقة غير معتمدة', count: 20 },
          { area: 'طحا نوب', count: 5 },
        ],
        allowedAreas,
      ),
    ).toEqual([
      { area: 'شبين القناطر', count: 8 },
      { area: 'طحا نوب', count: 5 },
    ])
  })
})

describe('phase-one locality scope', () => {
  it('keeps Qalyubia-wide expansion out of the Shibin-first rollout', () => {
    expect(PHASE_ONE_LOCAL_SEO_AREAS).toContain('شبين القناطر')
    expect(PHASE_ONE_LOCAL_SEO_AREAS).toContain('عرب الصوالحة')
    expect(PHASE_ONE_LOCAL_SEO_AREAS).not.toContain('طحا نوب')
    expect(PHASE_ONE_LOCAL_SEO_AREAS).not.toContain('طوخ')
    expect(PHASE_ONE_LOCAL_SEO_AREAS).not.toContain('قليوب')
    expect(PHASE_ONE_LOCAL_SEO_AREAS).not.toContain('قها')
    expect(PHASE_ONE_LOCAL_SEO_AREAS).not.toContain('مشتول السوق')
  })
})
