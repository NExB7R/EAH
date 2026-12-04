export type PlanRetention = {
  planCode: string
  totalLimit: number
  completeLimit: number
}

export type RetentionPlanSnapshot = {
  code?: string | null
  price_egp?: number | string | null
  duration_days?: number | null
  features?: unknown
  is_trial?: boolean | null
} | null

const BASIC_RETENTION: PlanRetention = {
  planCode: 'basic',
  totalLimit: 3,
  completeLimit: 3,
}

/**
 * Derive report retention from the active catalogue's persisted price and term.
 * Preserve the historic monthly / quarterly / annual archive limits.
 */
export function getPlanRetention(plan: RetentionPlanSnapshot): PlanRetention {
  if (!plan || plan.is_trial) return BASIC_RETENTION

  const price = Number(plan.price_egp ?? 0)
  if (!Number.isFinite(price) || price <= 0) return BASIC_RETENTION

  const code = plan.code || 'paid'
  const durationDays =
    typeof plan.duration_days === 'number' && Number.isFinite(plan.duration_days)
      ? plan.duration_days
      : 30

  // Preserve the original term-based archive contract:
  // monthly = 6, quarter/half-year = 12, annual = 24 (12 full + 12 summaries).
  if (durationDays >= 365) {
    return { planCode: code, totalLimit: 24, completeLimit: 12 }
  }

  if (durationDays >= 90) {
    return { planCode: code, totalLimit: 12, completeLimit: 12 }
  }

  return { planCode: code, totalLimit: 6, completeLimit: 6 }
}
