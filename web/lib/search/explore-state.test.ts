import { describe, expect, it } from 'vitest'
import { isExploreCatalogueUnavailable } from './explore-state'

describe('explore catalogue availability', () => {
  it('keeps a genuinely empty catalogue as a normal empty state', () => {
    expect(
      isExploreCatalogueUnavailable({
        allCount: 0,
        allLength: 0,
        selectedCount: 0,
        selectedLength: 0,
        requestFailed: false,
      }),
    ).toBe(false)
  })

  it('does not confuse filters with a catalogue load failure', () => {
    expect(
      isExploreCatalogueUnavailable({
        allCount: 12,
        allLength: 12,
        selectedCount: 12,
        selectedLength: 12,
        requestFailed: false,
      }),
    ).toBe(false)
  })

  it('reports an unavailable catalogue when the count says rows exist but the list is empty', () => {
    expect(
      isExploreCatalogueUnavailable({
        allCount: 12,
        allLength: 0,
        selectedCount: 12,
        selectedLength: 0,
        requestFailed: false,
      }),
    ).toBe(true)
  })

  it('reports an unavailable custom category when its independent count disagrees with the list', () => {
    expect(
      isExploreCatalogueUnavailable({
        allCount: 12,
        allLength: 12,
        selectedCount: 4,
        selectedLength: 0,
        requestFailed: false,
      }),
    ).toBe(true)
  })

  it('fails closed when a required catalogue read rejects or its count is unavailable', () => {
    expect(
      isExploreCatalogueUnavailable({
        allCount: 12,
        allLength: 12,
        selectedCount: null,
        selectedLength: 0,
        requestFailed: true,
      }),
    ).toBe(true)
  })
})
