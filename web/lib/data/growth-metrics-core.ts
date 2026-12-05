export type PlanPriceRelation =
  | { price_egp: number | string | null }
  | { price_egp: number | string | null }[]
  | null
  | undefined

/** A subscription is counted as paid only when its persisted plan has a positive price. */
export function hasPositivePaidPlanPrice(relation: PlanPriceRelation): boolean {
  const plan = Array.isArray(relation) ? (relation[0] ?? null) : relation
  if (!plan) return false

  const price = Number(plan.price_egp)
  return Number.isFinite(price) && price > 0
}

/** Returns null when there is no meaningful denominator. */
export function getPublishedShare(published: number, created: number): number | null {
  if (
    !Number.isFinite(published) ||
    !Number.isFinite(created) ||
    published < 0 ||
    created <= 0 ||
    published > created
  ) {
    return null
  }

  return Math.round((published / created) * 100)
}
