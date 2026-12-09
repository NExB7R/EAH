import { describe, expect, it } from 'vitest'
import { getAdSlotPlacement } from './placements'

describe('getAdSlotPlacement', () => {
  it('maps the three homepage placements to distinct display codes', () => {
    const codes = ['home_banner', 'home_feed', 'home_footer'].map((key) =>
      getAdSlotPlacement(key)?.displayCode,
    )

    expect(codes).toEqual(['EAH-HOME-01', 'EAH-HOME-02', 'EAH-HOME-03'])
    expect(new Set(codes).size).toBe(3)
  })

  it('keeps the footer placement above the footer', () => {
    expect(getAdSlotPlacement('home_footer')?.placement).toBe(
      'قبل فوتر الصفحة الرئيسية',
    )
  })

  it('describes the trend slot where the banner is actually rendered', () => {
    expect(getAdSlotPlacement('trend_pin')?.placement).toBe(
      'أعلى صفحة الترند قبل قائمة الأنشطة',
    )
  })

  it('returns null for unknown placement codes', () => {
    expect(getAdSlotPlacement('unknown')).toBeNull()
  })
})
