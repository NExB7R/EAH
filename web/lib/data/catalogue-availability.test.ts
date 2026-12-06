import { describe, expect, it } from 'vitest'
import { isCatalogueReadUnavailable } from './catalogue-availability'

describe('catalogue read availability', () => {
  it('keeps a verified empty catalogue as a normal empty state', () => {
    expect(
      isCatalogueReadUnavailable({
        listFailed: false,
        listLength: 0,
        count: 0,
      }),
    ).toBe(false)
  })

  it('shows an unavailable state when an empty list has no trustworthy count', () => {
    expect(
      isCatalogueReadUnavailable({
        listFailed: false,
        listLength: 0,
        count: null,
      }),
    ).toBe(true)
  })

  it('shows an unavailable state when the count says rows exist but the list is empty', () => {
    expect(
      isCatalogueReadUnavailable({
        listFailed: false,
        listLength: 0,
        count: 8,
      }),
    ).toBe(true)
  })

  it('preserves usable rows when only the independent count query fails', () => {
    expect(
      isCatalogueReadUnavailable({
        listFailed: false,
        listLength: 3,
        count: null,
      }),
    ).toBe(false)
  })

  it('fails closed when the list query itself rejects', () => {
    expect(
      isCatalogueReadUnavailable({
        listFailed: true,
        listLength: 0,
        count: 0,
      }),
    ).toBe(true)
  })

  it('rejects malformed counts and list lengths', () => {
    expect(
      isCatalogueReadUnavailable({
        listFailed: false,
        listLength: 0,
        count: -1,
      }),
    ).toBe(true)
    expect(
      isCatalogueReadUnavailable({
        listFailed: false,
        listLength: -1,
        count: 0,
      }),
    ).toBe(true)
  })
})
