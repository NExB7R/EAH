import { isEligiblePublicBusinessReference } from '@/lib/data/published-business-pool'

type RelatedPublicBusiness = {
  slug: string
  name: string
  is_published: boolean
}

type RelatedBusinessValue = RelatedPublicBusiness | RelatedPublicBusiness[] | null

export type PublicAdCandidate = {
  id: string
  title: string
  image_url: string | null
  link_url: string | null
  business_id: string | null
  target_business_id: string | null
  business: RelatedBusinessValue
  target_business: RelatedBusinessValue
}

export type PublicActiveAd = {
  id: string
  title: string
  image_url: string | null
  link_url: string | null
  business: {
    slug: string
    name: string
  } | null
}

function normalizeRelation(value: RelatedBusinessValue): RelatedPublicBusiness | null {
  return Array.isArray(value) ? (value[0] ?? null) : value
}

/** Convert only ads whose populated business references are public-eligible. */
export function toPublicActiveAd(row: PublicAdCandidate): PublicActiveAd | null {
  const business = normalizeRelation(row.business)
  const targetBusiness = normalizeRelation(row.target_business)

  // Validate every populated FK independently so a QA target cannot be treated as a standalone ad.
  if (
    (row.business_id && !isEligiblePublicBusinessReference(business)) ||
    (row.target_business_id && !isEligiblePublicBusinessReference(targetBusiness))
  ) {
    return null
  }

  const linkedBusiness = targetBusiness ?? business
  return {
    id: row.id,
    title: row.title,
    image_url: row.image_url,
    link_url: row.link_url,
    business: linkedBusiness
      ? { slug: linkedBusiness.slug, name: linkedBusiness.name }
      : null,
  }
}

export function filterEligiblePublicAds(
  rows: PublicAdCandidate[] | null,
  limit: number,
): PublicActiveAd[] {
  if (!Number.isInteger(limit) || limit <= 0) return []
  return (rows ?? [])
    .map(toPublicActiveAd)
    .filter((ad): ad is PublicActiveAd => ad !== null)
    .slice(0, limit)
}
