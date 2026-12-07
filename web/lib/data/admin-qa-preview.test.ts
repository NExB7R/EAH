import { describe, expect, it } from 'vitest'
import { mergeQaPreviewById } from './admin-qa-preview-utils'

describe('mergeQaPreviewById', () => {
  it('keeps public rows and appends unique preview rows', () => {
    expect(
      mergeQaPreviewById(
        [{ id: 'public-1', name: 'Public' }],
        [{ id: 'qa-1', name: 'QA' }],
      ),
    ).toEqual([
      { id: 'public-1', name: 'Public' },
      { id: 'qa-1', name: 'QA' },
    ])
  })

  it('does not duplicate IDs and lets the latest preview row replace the same ID', () => {
    expect(
      mergeQaPreviewById(
        [{ id: 'shared', name: 'Public copy' }],
        [{ id: 'shared', name: 'Preview copy' }],
      ),
    ).toEqual([{ id: 'shared', name: 'Preview copy' }])
  })

  it('returns an empty array when both catalogues are empty', () => {
    expect(mergeQaPreviewById([], [])).toEqual([])
  })

  it('accepts readonly public and preview catalogues', () => {
    const publicRows = [{ id: 'public-1', name: 'Public' }] as const
    const previewRows = [] as const

    expect(mergeQaPreviewById(publicRows, previewRows)).toEqual([
      { id: 'public-1', name: 'Public' },
    ])
  })

})
