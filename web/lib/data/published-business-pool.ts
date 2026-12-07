const MAX_PUBLISHED_BUSINESSES = 500
const DEFAULT_PUBLISHED_BUSINESSES = 100

/**
 * QA fixtures may be shown only in a local development server after an explicit opt-in.
 * NODE_ENV is deliberately part of the guard: setting the flag on Vercel or in a production
 * build can never expose QA data through public discovery.
 */
export function shouldIncludeQaFixturesInLocalDemo(): boolean {
  return (
    process.env.NODE_ENV === 'development' &&
    process.env.DEMO_BYPASS_QA_FILTER === 'true'
  )
}

/** Partitions Next.js data caches between normal discovery and local QA previews. */
export const QA_DISCOVERY_CACHE_VARIANT = shouldIncludeQaFixturesInLocalDemo()
  ? 'local-qa-demo'
  : 'public-only'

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

/** QA-only activities are never part of public discovery outside the local opt-in. */
export function isQaFixtureBusinessSlug(slug: unknown): boolean {
  return typeof slug === 'string' && /^(?:eah-)?qa-test-/i.test(slug)
}

/** Defense in depth for public pools after the database-level slug filters. */
export function withoutQaFixtureBusinessRows<T extends object>(rows: T[] | null): T[] {
  return (rows ?? []).filter(
    (row) => !isQaFixtureBusinessSlug((row as { slug?: unknown }).slug),
  )
}

/** Public business references must be published and non-QA except in local demo mode. */
export function isEligiblePublicBusinessReference(
  business: { slug?: unknown; is_published?: unknown } | null,
): boolean {
  if (!business || business.is_published !== true) return false
  return shouldIncludeQaFixturesInLocalDemo() || !isQaFixtureBusinessSlug(business.slug)
}

/** Public discovery rows must be published; QA fixtures are local-preview-only. */
export function onlyPublicBusinessRows<T extends object>(rows: T[] | null): T[] {
  const published = onlyPublishedBusinessRows(rows)
  return shouldIncludeQaFixturesInLocalDemo()
    ? published
    : withoutQaFixtureBusinessRows(published)
}


/** A query flag alone is never sufficient to expose QA data. */
export function canPreviewQaHomepage(
  requested: boolean,
  role: string | null | undefined,
): boolean {
  return requested && role === 'super_admin'
}
