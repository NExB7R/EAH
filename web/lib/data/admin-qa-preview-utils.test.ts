import { describe, expect, it } from 'vitest'
import { getQaPreviewBusinessIds } from './admin-qa-preview-utils'

describe('private QA preview business IDs', () => {
  it('returns unique IDs for demo and QA fixtures but never for real businesses', () => {
    expect(
      getQaPreviewBusinessIds([
        { id: 'demo-id', slug: 'demo-featured-restaurant' },
        { id: 'legacy-qa-id', slug: 'qa-test-restaurant-01' },
        { id: 'batch-qa-id', slug: 'eah-qa-test-a1b2c3d4-market' },
        { id: 'real-id', slug: 'real-restaurant' },
        { id: 'demo-id', slug: 'demo-featured-restaurant' },
      ]),
    ).toEqual(['demo-id', 'legacy-qa-id', 'batch-qa-id'])
  })

  it('returns an empty list when there are no fixture businesses', () => {
    expect(getQaPreviewBusinessIds([])).toEqual([])
    expect(getQaPreviewBusinessIds([{ id: 'real-id', slug: 'real-business' }])).toEqual([])
  })
})
