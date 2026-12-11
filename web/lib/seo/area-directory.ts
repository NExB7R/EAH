/**
 * Phase-one local SEO scope: Shibin El-Qanater city and matching names in EAH's
 * area catalogue. Other Qalyubia centres require a reviewed hierarchy first.
 */
export const PHASE_ONE_LOCAL_SEO_AREAS = [
  'شبين القناطر',
  'الاحراز',
  'الحزانية',
  'الحسانية',
  'الحصافة',
  'الزهويين',
  'السلمانية',
  'الشوبك',
  'العطارة',
  'الغريري',
  'القشيش',
  'القلزم',
  'الكوم الاحمر',
  'المريج',
  'عرب الصوالحة',
  'كفر الدير',
  'كفر الشرفا القبلى',
  'كفر الشوبك',
  'كفر الشيخة سالمة',
  'كفر سعد بحيرى',
  'كفر شبين',
  'منشأة الكرام',
  'منية شبين',
  'نزلة عرب جهينة',
  'نوى',
] as const

export const MIN_INDEXABLE_AREA_BUSINESSES = 5

export function isIndexableAreaDirectory(
  area: string | null | undefined,
  count: number | null | undefined,
  approvedAreas: readonly string[],
): boolean {
  const cleanArea = area?.trim()
  return Boolean(
    cleanArea &&
      approvedAreas.includes(cleanArea) &&
      typeof count === 'number' &&
      Number.isInteger(count) &&
      count >= MIN_INDEXABLE_AREA_BUSINESSES,
  )
}

export type ActiveAreaDirectoryCandidate = {
  area: string
  count: number
}

export function getIndexableAreaDirectories(
  activeAreas: readonly ActiveAreaDirectoryCandidate[],
  approvedAreas: readonly string[],
): ActiveAreaDirectoryCandidate[] {
  return activeAreas.filter((entry) =>
    isIndexableAreaDirectory(entry.area, entry.count, approvedAreas),
  )
}
