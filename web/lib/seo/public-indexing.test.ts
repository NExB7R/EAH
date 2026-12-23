import { describe, expect, it } from 'vitest'
import { isPublicSearchIndexingEnabled } from './public-indexing'

describe('public search indexing deployment gate', () => {
  it('allows identified Vercel Production deployments', () => {
    expect(isPublicSearchIndexingEnabled({ NODE_ENV: 'production', VERCEL_ENV: 'production' })).toBe(true)
  })

  it('blocks Preview deployments even when the opt-in is accidentally set', () => {
    expect(isPublicSearchIndexingEnabled({ NODE_ENV: 'production', VERCEL_ENV: 'preview', EAH_SEARCH_INDEXING: 'true' })).toBe(false)
  })

  it('requires explicit opt-in on an unidentified production host', () => {
    expect(isPublicSearchIndexingEnabled({ NODE_ENV: 'production' })).toBe(false)
    expect(isPublicSearchIndexingEnabled({ NODE_ENV: 'production', EAH_SEARCH_INDEXING: 'true' })).toBe(true)
  })

  it('never enables indexing in development or after an explicit opt-out', () => {
    expect(isPublicSearchIndexingEnabled({ NODE_ENV: 'development', EAH_SEARCH_INDEXING: 'true' })).toBe(false)
    expect(isPublicSearchIndexingEnabled({ NODE_ENV: 'production', VERCEL_ENV: 'production', EAH_SEARCH_INDEXING: 'false' })).toBe(false)
  })
})
