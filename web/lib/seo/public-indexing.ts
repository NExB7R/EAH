export type SearchIndexEnvironment = {
  NODE_ENV?: string
  VERCEL_ENV?: string
  EAH_SEARCH_INDEXING?: string
}

/** Only identified Vercel Production deployments, or an explicitly approved production host, may be indexed. */
export function isPublicSearchIndexingEnabled(
  environment: SearchIndexEnvironment = process.env,
): boolean {
  if (environment.EAH_SEARCH_INDEXING === 'false') return false
  if (environment.NODE_ENV !== 'production') return false
  if (environment.VERCEL_ENV) return environment.VERCEL_ENV === 'production'
  return environment.EAH_SEARCH_INDEXING === 'true'
}
