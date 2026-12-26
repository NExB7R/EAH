import 'server-only'

import { requireAdmin } from '@/lib/auth/admin'
import { createServiceClient } from '@/lib/supabase/service'
import { SELLER_TRIAL_PLAN_CODE } from '@/lib/subscription-policy'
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

type ServiceClient = ReturnType<typeof createServiceClient>
type BusinessIdChunk = string[]

const BUSINESS_ID_PAGE_SIZE = 500
const MAX_REAL_BUSINESSES = 5000
const SUBSCRIPTION_ROWS_PER_CHUNK = 5000

function countOrThrow(
  result: { count: number | null; error: unknown | null },
  message: string,
): number {
  if (result.error) throw new Error(message)
  return result.count ?? 0
}

/**
 * Read only real activity IDs so QA orders, reveals, reviews, and subscriptions
 * never leak into acquisition metrics. Keep the ID set bounded for safe IN filters.
 */
async function getNonQaBusinessIdChunks(service: ServiceClient): Promise<BusinessIdChunk[]> {
  const chunks: BusinessIdChunk[] = []

  for (let offset = 0; offset <= MAX_REAL_BUSINESSES; offset += BUSINESS_ID_PAGE_SIZE) {
    const { data, error } = await service
      .from('businesses')
      .select('id')
      .not('slug', 'ilike', 'demo-%')
      .not('slug', 'ilike', 'eah-qa-test-%')
      .not('slug', 'ilike', 'qa-test-%')
      .order('id', { ascending: true })
      .range(offset, offset + BUSINESS_ID_PAGE_SIZE - 1)

    if (error) throw new Error('تعذر تحميل معرّفات الأنشطة الحقيقية لمؤشرات النمو.')

    const ids = (data ?? []).map((row) => row.id)

    // Fetch one final sentinel page at the bound so exactly 5,000 records
    // remain supported while larger inventories fail closed.
    if (offset === MAX_REAL_BUSINESSES) {
      if (ids.length > 0) {
        throw new Error(
          'مخزون الأنشطة الحقيقية تجاوز حد القياس الآمن؛ يلزم توسيع الاستعلام المقسّم قبل عرض المؤشرات.',
        )
      }
      return chunks
    }

    if (ids.length > 0) chunks.push(ids)
    if (ids.length < BUSINESS_ID_PAGE_SIZE) return chunks
  }

  return chunks
}

async function countContactReveals(
  service: ServiceClient,
  businessIds: BusinessIdChunk[],
  since: string,
): Promise<number> {
  const results = await Promise.all(
    businessIds.map((ids) =>
      service
        .from('contact_reveals')
        .select('id', { count: 'exact', head: true })
        .in('business_id', ids)
        .gte('created_at', since),
    ),
  )

  return results.reduce(
    (total, result) =>
      total + countOrThrow(result, 'تعذر تحميل كشوف التواصل للأنشطة الحقيقية.'),
    0,
  )
}

async function countOrders(
  service: ServiceClient,
  businessIds: BusinessIdChunk[],
  since: string,
): Promise<number> {
  const results = await Promise.all(
    businessIds.map((ids) =>
      service
        .from('order_requests')
        .select('id', { count: 'exact', head: true })
        .in('business_id', ids)
        .gte('created_at', since),
    ),
  )

  return results.reduce(
    (total, result) => total + countOrThrow(result, 'تعذر تحميل طلبات الأنشطة الحقيقية.'),
    0,
  )
}

async function countReviews(
  service: ServiceClient,
  businessIds: BusinessIdChunk[],
  since: string,
): Promise<number> {
  const results = await Promise.all(
    businessIds.map((ids) =>
      service
        .from('business_reviews')
        .select('id', { count: 'exact', head: true })
        .in('business_id', ids)
        .gte('created_at', since),
    ),
  )

  return results.reduce(
    (total, result) => total + countOrThrow(result, 'تعذر تحميل تقييمات الأنشطة الحقيقية.'),
    0,
  )
}

async function countPaidPlanApprovals(
  service: ServiceClient,
  businessIds: BusinessIdChunk[],
  since: string,
): Promise<number> {
  const results = await Promise.all(
    businessIds.map((ids) =>
      service
        .from('business_subscriptions')
        .select('id, plan:subscription_plans!inner(price_egp)')
        .in('business_id', ids)
        .not('plan_id', 'is', null)
        .eq('is_trial', false)
        .not('approved_at', 'is', null)
        .gte('approved_at', since)
        .limit(SUBSCRIPTION_ROWS_PER_CHUNK),
    ),
  )

  return results.reduce((total, result) => {
    if (result.error) throw new Error('تعذر تحميل اعتمادات الباقات المدفوعة.')
    if ((result.data ?? []).length >= SUBSCRIPTION_ROWS_PER_CHUNK) {
      throw new Error('عدد اعتمادات الباقات تجاوز حد القياس الآمن؛ يلزم تقسيم الفترة قبل العرض.')
    }

    const paidRows = (result.data ?? []).filter((row) =>
      hasPositivePaidPlanPrice(row.plan as unknown as PlanPriceRelation),
    )
    return total + paidRows.length
  }, 0)
}

async function countSellerTrialStarts(
  service: ServiceClient,
  businessIds: BusinessIdChunk[],
  since: string,
): Promise<number> {
  const results = await Promise.all(
    businessIds.map((ids) =>
      service
        .from('business_subscriptions')
        .select('id, plan:subscription_plans!inner(code, price_egp)')
        .in('business_id', ids)
        .not('plan_id', 'is', null)
        .eq('is_trial', true)
        .gte('starts_at', since)
        .limit(SUBSCRIPTION_ROWS_PER_CHUNK),
    ),
  )

  return results.reduce((total, result) => {
    if (result.error) throw new Error('تعذر تحميل بدايات التجربة للأنشطة الحقيقية.')
    if ((result.data ?? []).length >= SUBSCRIPTION_ROWS_PER_CHUNK) {
      throw new Error('عدد التجارب تجاوز حد القياس الآمن؛ يلزم تقسيم الفترة قبل العرض.')
    }

    const trialRows = (result.data ?? []).filter((row) => {
      const relation = row.plan as
        | { code: string; price_egp: number | string | null }
        | { code: string; price_egp: number | string | null }[]
        | null
      const plan = Array.isArray(relation) ? (relation[0] ?? null) : relation
      return plan?.code === SELLER_TRIAL_PLAN_CODE && hasPositivePaidPlanPrice(plan)
    })

    return total + trialRows.length
  }, 0)
}

/**
 * Admin-only acquisition and activation metrics.
 * Counts are restricted to non-QA activities and their records. This function
 * deliberately does not infer page views, ad delivery, or collected revenue.
 */
export async function getGrowthMetrics(days = 30): Promise<GrowthMetrics> {
  const auth = await requireAdmin()
  if (!auth.ok) throw new Error(auth.error)

  const periodDays = Number.isInteger(days) ? Math.max(1, Math.min(days, 90)) : 30
  const since = new Date(Date.now() - periodDays * 24 * 60 * 60 * 1000).toISOString()

  let service: ServiceClient
  try {
    service = createServiceClient()
  } catch {
    throw new Error('تعذر فتح مصدر مؤشرات النمو الآمن. حاول إعادة تحميل الصفحة.')
  }

  const [businessIds, trialRuntimeReady] = await Promise.all([
    getNonQaBusinessIdChunks(service),
    isAtomicSubscriptionRuntimeReady(),
  ])

  const [
    newBusinessesResult,
    newPublishedBusinessesResult,
    publishedBusinessesResult,
    ownedPublishedBusinessesResult,
    contactReveals,
    orders,
    reviews,
    paidPlanApprovals,
    trialStarts,
  ] = await Promise.all([
    service
      .from('businesses')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', since)
      .not('slug', 'ilike', 'demo-%')
      .not('slug', 'ilike', 'eah-qa-test-%')
      .not('slug', 'ilike', 'qa-test-%'),
    service
      .from('businesses')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', since)
      .eq('is_published', true)
      .not('slug', 'ilike', 'demo-%')
      .not('slug', 'ilike', 'eah-qa-test-%')
      .not('slug', 'ilike', 'qa-test-%'),
    service
      .from('businesses')
      .select('id', { count: 'exact', head: true })
      .eq('is_published', true)
      .not('slug', 'ilike', 'demo-%')
      .not('slug', 'ilike', 'eah-qa-test-%')
      .not('slug', 'ilike', 'qa-test-%'),
    service
      .from('businesses')
      .select('id', { count: 'exact', head: true })
      .eq('is_published', true)
      .not('owner_profile_id', 'is', null)
      .not('slug', 'ilike', 'demo-%')
      .not('slug', 'ilike', 'eah-qa-test-%')
      .not('slug', 'ilike', 'qa-test-%'),
    countContactReveals(service, businessIds, since),
    countOrders(service, businessIds, since),
    countReviews(service, businessIds, since),
    countPaidPlanApprovals(service, businessIds, since),
    trialRuntimeReady
      ? countSellerTrialStarts(service, businessIds, since)
      : Promise.resolve(null),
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
    'تعذر تحميل عدد الأنشطة المرتبطة بحسابات أصحاب الأنشطة لمؤشرات النمو.',
  )

  return {
    periodDays,
    supply: {
      newBusinesses,
      newPublishedBusinesses,
      publishedShare: getPublishedShare(newPublishedBusinesses, newBusinesses),
      publishedBusinessesNow,
      ownedPublishedBusinessesNow,
    },
    demand: { contactReveals, orders, reviews },
    monetization: { trialRuntimeReady, trialStarts, paidPlanApprovals },
  }
}
