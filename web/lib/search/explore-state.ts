import { isCatalogueReadUnavailable } from '@/lib/data/catalogue-availability'

export type ExploreCatalogueStateInput = {
  allCount: number | null
  allLength: number
  selectedCount: number | null
  selectedLength: number
  allListFailed: boolean
  selectedListFailed: boolean
}

/** True only when a required catalogue list is untrustworthy, not when filters return no matches. */
export function isExploreCatalogueUnavailable(input: ExploreCatalogueStateInput): boolean {
  return (
    isCatalogueReadUnavailable({
      listFailed: input.allListFailed,
      listLength: input.allLength,
      count: input.allCount,
    }) ||
    isCatalogueReadUnavailable({
      listFailed: input.selectedListFailed,
      listLength: input.selectedLength,
      count: input.selectedCount,
    })
  )
}
