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
