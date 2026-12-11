export type SearchIndexEnvironment = {
  NODE_ENV?: string
  VERCEL_ENV?: string
  CONTEXT?: string
  NETLIFY_CONTEXT?: string
  EAH_SEARCH_INDEXING?: string
}

/** Only identified production deployments may be indexed. */
export function isPublicSearchIndexingEnabled(
  environment: SearchIndexEnvironment = process.env,
): boolean {
  if (environment.EAH_SEARCH_INDEXING === 'false') return false
  if (environment.NODE_ENV !== 'production') return false

  if (environment.VERCEL_ENV) return environment.VERCEL_ENV === 'production'

  const context = environment.CONTEXT ?? environment.NETLIFY_CONTEXT
  if (context) return context === 'production'

  return environment.EAH_SEARCH_INDEXING === 'true'
}
