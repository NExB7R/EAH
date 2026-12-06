export type CatalogueReadStateInput = {
  listFailed: boolean
  listLength: number
  count: number | null
}

/**
 * Distinguish a real empty result from an unavailable read without discarding
 * usable rows when an optional exact-count query fails.
 */
export function isCatalogueReadUnavailable(input: CatalogueReadStateInput): boolean {
  if (input.listFailed) return true

  if (!Number.isSafeInteger(input.listLength) || input.listLength < 0) {
    return true
  }

  // A successfully loaded list is usable even if the independent count failed.
  if (input.listLength > 0) return false

  if (input.count === null) return true
  if (!Number.isSafeInteger(input.count) || input.count < 0) return true

  return input.count > 0
}
