import 'server-only'

import { requireAdmin } from '@/lib/auth/admin'
import { createServiceClient } from '@/lib/supabase/service'
import { isAtomicSubscriptionRuntimeReady } from './subscription-runtime'
import { getPublishedShare, hasPositivePaidPlanPrice, type PlanPriceRelation } from './growth-metrics-core'

export type GrowthMetrics = {
  periodDays: number
  supply: {
    newBusinesses: number
    newPublishedBusinesses: number
    publishedShare: number | null
    publishedBusinessesNow: number
    ownedPublishedBusinessesNow: number
    newMerchants: number
    newCustomers: number
  }
  demand: {
    contactReveals: number
    orders: number
    reviews: number
  }
  monetization: {
    trialRuntimeReady: boolean
    trialStarts: number | null
    paidPlanApprovals: number
  }
}

function countOrThrow(result: { count: number | null; error: unknown | null }, message: string): number {
  if (result.error) throw new Error(message)
  return result.count ?? 0
}

/**
 * Admin-only acquisition and activation metrics.
 * This intentionally does not infer page views, ad delivery, or collected revenue
 * from tables that are not currently wired to trustworthy event/payment flows.
 */
export async function getGrowthMetrics(days = 30): Promise<GrowthMetrics> {
  const auth = await requireAdmin()
  if (!auth.ok) throw new Error(auth.error)

  const periodDays = Number.isInteger(days) ? Math.max(1, Math.min(days, 90)) : 30
  const since = new Date(Date.now() - periodDays * 24 * 60 * 60 * 1000).toISOString()

  let service: ReturnType<typeof createServiceClient>
  try {
    service = createServiceClient()
  } catch {
    throw new Error('تعذر فتح مصدر مؤشرات النمو الآمن. حاول إعادة تحميل الصفحة.')
  }

  const trialRuntimeReady = await isAtomicSubscriptionRuntimeReady()

  const [
    newBusinessesResult,
    newPublishedBusinessesResult,
    publishedBusinessesResult,
    ownedPublishedBusinessesResult,
    newMerchantsResult,
    newCustomersResult,
    contactRevealsResult,
    ordersResult,
    reviewsResult,
    paidApprovalsResult,
  ] = await Promise.all([
    service
      .from('businesses')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', since)
      .not('slug', 'ilike', 'eah-qa-test-%')
      .not('slug', 'ilike', 'qa-test-%'),
    service
      .from('businesses')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', since)
      .eq('is_published', true)
      .not('slug', 'ilike', 'eah-qa-test-%')
      .not('slug', 'ilike', 'qa-test-%'),
    service
      .from('businesses')
      .select('id', { count: 'exact', head: true })
      .eq('is_published', true)
      .not('slug', 'ilike', 'eah-qa-test-%')
      .not('slug', 'ilike', 'qa-test-%'),
    service
      .from('businesses')
      .select('id', { count: 'exact', head: true })
      .eq('is_published', true)
      .not('owner_profile_id', 'is', null)
      .not('slug', 'ilike', 'eah-qa-test-%')
      .not('slug', 'ilike', 'qa-test-%'),
    service
      .from('user_roles')
      .select('user_id', { count: 'exact', head: true })
      .eq('role', 'merchant')
      .gte('created_at', since),
    service
      .from('user_roles')
      .select('user_id', { count: 'exact', head: true })
      .eq('role', 'customer')
      .gte('created_at', since),
    service
      .from('contact_reveals')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', since),
    service
      .from('order_requests')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', since),
    service
      .from('business_reviews')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', since),
    service
      .from('business_subscriptions')
      .select('id, plan:subscription_plans!inner(price_egp)')
      .not('plan_id', 'is', null)
      .eq('is_trial', false)
      .not('approved_at', 'is', null)
      .gte('approved_at', since)
      .limit(10000),
  ])

  const newBusinesses = countOrThrow(
    newBusinessesResult,
    'تعذر تحميل عدد الأنشطة الجديدة لمؤشرات النمو.',
  )
  const newPublishedBusinesses = countOrThrow(
    newPublishedBusinessesResult,
    'تعذر تحميل عدد الأنشطة المنشورة حديثًا لمؤشرات النمو.',
  )
  const publishedBusinessesNow = countOrThrow(
    publishedBusinessesResult,
    'تعذر تحميل عدد الأنشطة المنشورة لمؤشرات النمو.',
  )
  const ownedPublishedBusinessesNow = countOrThrow(
    ownedPublishedBusinessesResult,
    'تعذر تحميل عدد الأنشطة المرتبطة ببايع لمؤشرات النمو.',
  )
  const newMerchants = countOrThrow(
    newMerchantsResult,
    'تعذر تحميل حسابات البايعين الجديدة لمؤشرات النمو.',
  )
  const newCustomers = countOrThrow(
    newCustomersResult,
    'تعذر تحميل حسابات المشترين الجديدة لمؤشرات النمو.',
  )
  const contactReveals = countOrThrow(
    contactRevealsResult,
    'تعذر تحميل عمليات كشف التواصل لمؤشرات النمو.',
  )
  const orders = countOrThrow(ordersResult, 'تعذر تحميل الطلبات الجديدة لمؤشرات النمو.')
  const reviews = countOrThrow(reviewsResult, 'تعذر تحميل التقييمات الجديدة لمؤشرات النمو.')

  if (paidApprovalsResult.error) {
    throw new Error('تعذر تحميل اعتمادات الباقات لمؤشرات النمو.')
  }
  const paidPlanApprovals = (paidApprovalsResult.data ?? []).filter((row) =>
    hasPositivePaidPlanPrice(row.plan as unknown as PlanPriceRelation),
  ).length

  let trialStarts: number | null = null
  if (trialRuntimeReady) {
    const { data, error } = await service
      .from('business_subscriptions')
      .select('id, plan:subscription_plans!inner(code, price_egp)')
      .not('plan_id', 'is', null)
      .eq('is_trial', true)
      .gte('starts_at', since)
      .limit(10000)

    if (error) throw new Error('تعذر تحميل بدايات التجربة لمؤشرات النمو.')
    trialStarts = (data ?? []).filter((row) => {
      const relation = row.plan as
        | { code: string; price_egp: number | string | null }
        | { code: string; price_egp: number | string | null }[]
        | null
      const plan = Array.isArray(relation) ? (relation[0] ?? null) : relation
      return plan?.code === 'featured_monthly' && hasPositivePaidPlanPrice(plan)
    }).length
  }

  return {
    periodDays,
    supply: {
      newBusinesses,
      newPublishedBusinesses,
      publishedShare: getPublishedShare(newPublishedBusinesses, newBusinesses),
      publishedBusinessesNow,
      ownedPublishedBusinessesNow,
      newMerchants,
      newCustomers,
    },
    demand: { contactReveals, orders, reviews },
    monetization: { trialRuntimeReady, trialStarts, paidPlanApprovals },
  }
}
