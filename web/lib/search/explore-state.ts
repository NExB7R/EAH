export type ExploreCatalogueStateInput = {
  allCount: number | null
  allLength: number
  selectedCount: number | null
  selectedLength: number
  requestFailed: boolean
}

/** True only when the catalogue read is untrustworthy, not when filters return no matches. */
export function isExploreCatalogueUnavailable(input: ExploreCatalogueStateInput): boolean {
  if (input.requestFailed || input.allCount === null || input.selectedCount === null) {
    return true
  }

  return (
    (input.allCount > 0 && input.allLength === 0) ||
    (input.selectedCount > 0 && input.selectedLength === 0)
  )
}
