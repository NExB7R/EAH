import { describe, expect, it } from 'vitest'
import { isPublicSearchIndexingEnabled } from './public-indexing'

describe('public search indexing deployment gate', () => {
  it('allows identified production deployments', () => {
    expect(isPublicSearchIndexingEnabled({ NODE_ENV: 'production', VERCEL_ENV: 'production' })).toBe(true)
    expect(isPublicSearchIndexingEnabled({ NODE_ENV: 'production', CONTEXT: 'production' })).toBe(true)
  })

  it('blocks preview and branch deployments even when the opt-in is accidentally set', () => {
    expect(isPublicSearchIndexingEnabled({ NODE_ENV: 'production', VERCEL_ENV: 'preview', EAH_SEARCH_INDEXING: 'true' })).toBe(false)
    expect(isPublicSearchIndexingEnabled({ NODE_ENV: 'production', CONTEXT: 'branch-deploy' })).toBe(false)
    expect(isPublicSearchIndexingEnabled({ NODE_ENV: 'production', NETLIFY_CONTEXT: 'deploy-preview' })).toBe(false)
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
