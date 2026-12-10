import { isQaFixtureBusinessSlug } from './published-business-pool'

/** Resolve unique IDs for synthetic businesses already approved by the private preview reader. */
export function getQaPreviewBusinessIds(
  businesses: readonly { id: string; slug: string }[],
): string[] {
  const ids = new Set<string>()
  for (const business of businesses) {
    if (business.id.trim() && isQaFixtureBusinessSlug(business.slug)) {
      ids.add(business.id)
    }
  }
  return [...ids]
}

/** Merge public and privileged QA rows without mutating either source catalogue. */
export function mergeQaPreviewById<T extends { id: string }>(
  publicRows: readonly T[],
  previewRows: readonly T[],
): T[] {
  const rows = new Map<string, T>()
  for (const row of publicRows) rows.set(row.id, row)
  for (const row of previewRows) rows.set(row.id, row)
  return [...rows.values()]
}
