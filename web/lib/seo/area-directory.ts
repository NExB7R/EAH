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
