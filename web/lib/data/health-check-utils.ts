import { isQaFixtureBusinessSlug } from './published-business-pool'

const FIXABLE_HEALTH_CHECK_IDS = new Set(['published-without-branch', 'orphan-branches', 'stale-orders'])

export type HealthBusinessReference = {
  id: string
  slug?: unknown
}

export function isOperationalHealthBusinessSlug(slug: unknown): boolean {
  if (typeof slug !== 'string') return true
  return !slug.toLowerCase().startsWith('demo-') && !isQaFixtureBusinessSlug(slug)
}

export function getBusinessIdsMissingPrimaryBranch(
  businesses: readonly HealthBusinessReference[],
  primaryBusinessIds: readonly (string | null)[],
): string[] {
  const primaryIds = new Set(primaryBusinessIds.filter((id): id is string => typeof id === 'string'))
  return businesses
    .filter((business) => isOperationalHealthBusinessSlug(business.slug) && !primaryIds.has(business.id))
    .map((business) => business.id)
}

export function canOfferHealthRepair(check: {
  id: string
  status?: string
  fixable?: boolean
}): boolean {
  return check.fixable === true && check.status !== 'ok' && FIXABLE_HEALTH_CHECK_IDS.has(check.id)
}
