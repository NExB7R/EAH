export type AdSlotPlacement = {
  displayCode: string
  placement: string
  summary: string
}

const AD_SLOT_PLACEMENTS: Record<string, AdSlotPlacement> = {
  home_banner: {
    displayCode: 'EAH-HOME-01',
    placement: 'بعد قسم الترند مباشرة',
    summary: 'بانر رئيسي عريض يظهر بعد الأنشطة الأكثر تفاعلًا',
  },
  home_feed: {
    displayCode: 'EAH-HOME-02',
    placement: 'في منتصف الصفحة الرئيسية',
    summary: 'مساحة مدمجة بين أقسام الاكتشاف والعروض',
  },
  home_footer: {
    displayCode: 'EAH-HOME-03',
    placement: 'قبل فوتر الصفحة الرئيسية',
    summary: 'مساحة ختامية قبل معلومات وروابط المنصة',
  },
  category_banner: {
    displayCode: 'EAH-DISCOVERY-01',
    placement: 'أعلى نتائج التصنيف',
    summary: 'مساحة إعلانية تظهر أعلى نتائج التصنيف أثناء التصفح',
  },
  trend_pin: {
    displayCode: 'EAH-TREND-01',
    placement: 'أعلى صفحة الترند قبل قائمة الأنشطة',
    summary: 'بانر إعلاني يظهر في بداية صفحة الترند فوق قائمة الأنشطة الأكثر تفاعلًا',
  },
}

export function getAdSlotPlacement(code: string): AdSlotPlacement | null {
  return AD_SLOT_PLACEMENTS[code] ?? null
}
