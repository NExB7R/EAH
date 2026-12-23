const MAX_PUBLISHED_BUSINESSES = 500
const DEFAULT_PUBLISHED_BUSINESSES = 100

/**
 * Synthetic/demo records are permanently excluded from every application runtime.
 * Kept as a false-returning compatibility export until legacy callers are removed.
 */
export function shouldIncludeQaFixturesInLocalDemo(): boolean {
  return false
}

/** All discovery caches use the single real-public-data variant. */
export const QA_DISCOVERY_CACHE_VARIANT = 'public-only'

/** Keep broad public discovery bounded; callers such as the home page use the lighter default. */
export function getPublishedBusinessLimit(requested = DEFAULT_PUBLISHED_BUSINESSES): number {
  if (!Number.isFinite(requested)) return DEFAULT_PUBLISHED_BUSINESSES
  return Math.min(MAX_PUBLISHED_BUSINESSES, Math.max(1, Math.floor(requested)))
}

/**
 * Defense in depth: drafts must never enter any public discovery/search pool.
 * The query selects is_published explicitly; the generated Supabase row type
 * does not currently expose that column, so inspect it through a narrow runtime cast.
 */
export function onlyPublishedBusinessRows<T extends object>(rows: T[] | null): T[] {
  return (rows ?? []).filter(
    (row) => (row as { is_published?: unknown }).is_published === true,
  )
}

/**
 * Recognize all retired synthetic activity namespaces. Keep these checks even
 * after data cleanup so a stale restore or accidental import cannot surface them.
 */
export function isQaFixtureBusinessSlug(slug: unknown): boolean {
  return typeof slug === 'string' && /^(?:demo-|(?:eah-)?qa-test-)/i.test(slug)
}

/** Recognize a synthetic activity returned through a PostgREST relation. */
export function isQaFixtureBusinessRelation(relation: unknown): boolean {
  const business = Array.isArray(relation) ? relation[0] : relation
  if (typeof business !== 'object' || business === null) return false
  return isQaFixtureBusinessSlug((business as { slug?: unknown }).slug)
}

/** Defense in depth for public pools after the database-level slug filters. */
export function withoutQaFixtureBusinessRows<T extends object>(rows: T[] | null): T[] {
  return (rows ?? []).filter(
    (row) => !isQaFixtureBusinessSlug((row as { slug?: unknown }).slug),
  )
}

/** Public business references must be published and must never reference synthetic rows. */
export function isEligiblePublicBusinessReference(
  business: { slug?: unknown; is_published?: unknown } | null,
): boolean {
  return Boolean(
    business &&
      business.is_published === true &&
      !isQaFixtureBusinessSlug(business.slug),
  )
}

/** Public discovery rows must always exclude all retired synthetic activity namespaces. */
export function onlyPublicBusinessRows<T extends object>(rows: T[] | null): T[] {
  return withoutQaFixtureBusinessRows(onlyPublishedBusinessRows(rows))
}

/**
 * Retired permanently on 24 December 2026. The arguments remain for compatibility
 * with legacy route callers, but no role, host, query flag or environment can reopen
 * the synthetic-data preview.
 */
export function canPreviewQaHomepage(
  _requested: boolean,
  _role: string | null | undefined,
  _configuredSiteUrl?: string,
  _requestHost?: string | null,
): boolean {
  return false
}
