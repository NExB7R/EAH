import { getVercelPreviewDatabaseError } from '@/lib/supabase/preview-safety'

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

/**
 * Recognize every known synthetic activity namespace:
 * - demo-* visual fixtures from the legacy visual seed
 * - qa-test-* historical QA fixtures
 * - eah-qa-test-* batch-scoped QA fixtures
 *
 * These rows are preview-only in the application and must never be mistaken
 * for real merchant listings or enabled for public interactions.
 */
export function isQaFixtureBusinessSlug(slug: unknown): boolean {
  return typeof slug === 'string' && /^(?:demo-|(?:eah-)?qa-test-)/i.test(slug)
}

/** Recognize a QA activity returned through a PostgREST one-to-one or one-to-many relation. */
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


const PRIVATE_QA_PREVIEW_ORIGIN = 'https://main--eah-app.netlify.app'
const PRIVATE_QA_PREVIEW_HOST = 'main--eah-app.netlify.app'

/**
 * A query flag is only a request. QA data is readable by an admin as before,
 * by local development with its explicit local-only opt-in, on the exact
 * private Netlify main deploy, or on an isolated Vercel Preview with a matching host.
 */
export function canPreviewQaHomepage(
  requested: boolean,
  role: string | null | undefined,
  configuredSiteUrl?: string,
  requestHost?: string | null,
): boolean {
  if (!requested) return false
  if (role === 'super_admin' || shouldIncludeQaFixturesInLocalDemo()) return true
  if (!configuredSiteUrl?.trim() || !requestHost?.trim()) return false

  try {
    const configuredUrl = new URL(configuredSiteUrl)

    if (process.env.VERCEL_ENV === 'preview') {
      const isolationError = getVercelPreviewDatabaseError({
        vercelEnv: process.env.VERCEL_ENV,
        supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
        allowedProjectRef: process.env.EAH_QA_ALLOWED_PROJECT_REF,
      })
      const deploymentHost = process.env.VERCEL_URL?.trim().toLowerCase()
      if (isolationError || !deploymentHost) return false

      const deploymentUrl = new URL('https://' + deploymentHost)
      return (
        configuredUrl.origin === deploymentUrl.origin &&
        configuredUrl.pathname === '/' &&
        !configuredUrl.search &&
        !configuredUrl.hash &&
        requestHost.trim().toLowerCase() === deploymentUrl.host
      )
    }

    return (
      configuredUrl.origin === PRIVATE_QA_PREVIEW_ORIGIN &&
      configuredUrl.pathname === '/' &&
      !configuredUrl.search &&
      !configuredUrl.hash &&
      requestHost.trim().toLowerCase() === PRIVATE_QA_PREVIEW_HOST
    )
  } catch {
    return false
  }
}
