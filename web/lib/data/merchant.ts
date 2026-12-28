import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { getCairoDayStart } from '@/lib/utils/timezone'
import { requireSuccessfulQuery } from './query-result'
import { isAtomicSubscriptionRuntimeReady } from './subscription-runtime'
import { toOrderAttachmentPreviews } from '@/lib/data/order-attachments'
import type { OrderAttachmentPreview } from '@/lib/types/order-attachments'
import { canStartSellerTrial } from '@/lib/subscription-policy'

// ═══════════════════════════════════════════════════════════
// EAH — Merchant Data
// ═══════════════════════════════════════════════════════════

export type MerchantBusiness = {
  id: string
  slug: string
  name: string
  business_type: string
  area: string | null
  description: string | null
  hook: string | null
  address_text: string | null
  location: { lat: number; lng: number } | null
  logo_url: string | null
  cover_image_url: string | null
  is_published: boolean
  is_open: boolean
  accepts_whatsapp_orders: boolean
  accepts_online_orders?: boolean
  is_verified: boolean
  trust_score: number
  trust_tier: string
  successful_orders: number
  branches_count: number
  offers_count: number
  rating_avg: number
  rating_count: number
  created_at: string
}

export type MerchantContacts = {
  phone: string[]
  whatsapp: string[]
}

export type MerchantSubscription = {
  id: string
  status: string
  is_trial: boolean
  starts_at: string
  expires_at: string | null
  plan: {
    code: string
    name_ar: string
    price_egp: number
    features: string[]
    is_active: boolean
  } | null
  pending_request?: {
    id: string
    plan_name_ar: string
    price_egp: number
  } | null
  /** التجربة متاحة مرة واحدة للنشاط المنشور المرتبط بحساب صاحب النشاط المؤهل. */
  trial_available?: boolean
}

export type MerchantStats = {
  viewsToday: number
  viewsWeek: number
  viewsMonth: number
  ordersToday: number
  ordersWeek: number
  ordersTotal: number
  reviewsCount: number
}

// ─── Business (ملك صاحب النشاط) ───
export async function getMyBusiness(userId: string): Promise<MerchantBusiness | null> {
  const supabase = await createClient()
  const businessResult = await supabase
    .from('businesses')
    .select(
      'id, slug, name, business_type, area, description, hook, address_text, cover_image_url, is_published, is_open, is_verified, accepts_whatsapp_orders, accepts_online_orders, trust_score, trust_tier, successful_orders, branches_count, offers_count, rating_avg, rating_count, created_at, business_locations(latitude, longitude, is_primary)',
    )
    .eq('owner_profile_id', userId)
    .limit(1)
    .maybeSingle()
  const data = requireSuccessfulQuery(businessResult, 'تعذر تحميل نشاطك. حاول إعادة تحميل الصفحة.')

  if (!data) return null

  const logoResult = await supabase
    .from('business_media')
    .select('storage_path')
    .eq('business_id', data.id)
    .eq('media_type', 'logo')
    .eq('is_published', true)
    .order('sort_order', { ascending: true })
    .limit(1)
    .maybeSingle()
  const logo = requireSuccessfulQuery(logoResult, 'تعذر تحميل شعار نشاطك. حاول إعادة تحميل الصفحة.')

  const rawLocations =
    (
      data as typeof data & {
        business_locations?:
          { latitude: number | null; longitude: number | null; is_primary: boolean }[] | null
      }
    ).business_locations ?? []
  const primaryLocation = rawLocations.find((item) => item.is_primary) ?? rawLocations[0]
  const location =
    primaryLocation &&
    typeof primaryLocation.latitude === 'number' &&
    typeof primaryLocation.longitude === 'number' &&
    Number.isFinite(primaryLocation.latitude) &&
    Number.isFinite(primaryLocation.longitude)
      ? { lat: primaryLocation.latitude, lng: primaryLocation.longitude }
      : null

  const business = { ...(data as unknown as Record<string, unknown>) }
  delete business.business_locations

  return {
    ...(business as unknown as Omit<MerchantBusiness, 'logo_url' | 'location'>),
    location,
    logo_url: logo?.storage_path ?? null,
  }
}

// ─── Contacts ───
export async function getMyContacts(businessId: string): Promise<MerchantContacts> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user || user.is_anonymous) return { phone: [], whatsapp: [] }

  // Contact methods are private: prove this registered account owns
  // the requested activity before reading phone/WhatsApp values.
  const ownershipResult = await supabase
    .from('businesses')
    .select('id')
    .eq('id', businessId)
    .eq('owner_profile_id', user.id)
    .maybeSingle()
  const ownedBusiness = requireSuccessfulQuery(
    ownershipResult,
    'تعذر التحقق من ملكية النشاط. حاول إعادة تحميل الصفحة.',
  )

  if (!ownedBusiness) return { phone: [], whatsapp: [] }

  const contactsResult = await supabase
    .from('business_contact_methods')
    .select('method_type, value, is_primary, sort_order')
    .eq('business_id', businessId)
    .in('method_type', ['phone', 'whatsapp'])
    .order('sort_order', { ascending: true })

  const rows =
    requireSuccessfulQuery(
      contactsResult,
      'تعذر تحميل أرقام التواصل الحالية. لم يتم إخفاؤها أو تغييرها؛ حاول إعادة تحميل الصفحة.',
    ) ?? []
  const phone = rows
    .filter((contact) => contact.method_type === 'phone')
    .sort((a, b) => Number(b.is_primary) - Number(a.is_primary))
    .map((contact) => contact.value)
  const whatsapp = rows
    .filter((contact) => contact.method_type === 'whatsapp')
    .map((contact) => contact.value)

  return { phone, whatsapp }
}

// ─── Subscription ───
export async function getMySubscription(businessId: string): Promise<MerchantSubscription | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const [currentResult, pendingResult, businessResult, atomicTrialRuntimeReady] = await Promise.all(
    [
      supabase
        .from('business_subscriptions')
        .select(
          `
        id, status, is_trial, starts_at, expires_at,
        plan:subscription_plans(code, name_ar, price_egp, features, is_active)
      `,
        )
        .eq('business_id', businessId)
        .in('status', ['active', 'trial'])
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from('business_subscriptions')
        .select('id, plan:subscription_plans(name_ar, price_egp)')
        .eq('business_id', businessId)
        .eq('status', 'pending')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
      createServiceClient()
        .from('businesses')
        .select('trial_used, owner_profile_id, is_published')
        .eq('id', businessId)
        .eq('owner_profile_id', user.id)
        .maybeSingle(),
      isAtomicSubscriptionRuntimeReady(),
    ],
  )

  const readMessage = 'تعذر تحميل حالة الاشتراك. حاول إعادة تحميل الصفحة.'
  const current = requireSuccessfulQuery(currentResult, readMessage)
  const pending = requireSuccessfulQuery(pendingResult, readMessage)
  const biz = requireSuccessfulQuery(businessResult, readMessage)

  // Keep an already-active plan as the current entitlement while an upgrade
  // request waits for admin approval. A pending row must never shadow it.
  const sub = (current ?? pending) as unknown as MerchantSubscription | null
  const pendingRelation = pending?.plan as unknown as
    | { name_ar: string; price_egp: number | string }[]
    | { name_ar: string; price_egp: number | string }
    | null
  const pendingPlan = Array.isArray(pendingRelation)
    ? (pendingRelation[0] ?? null)
    : pendingRelation
  const pendingRequest =
    pending && pendingPlan
      ? {
          id: pending.id,
          plan_name_ar: pendingPlan.name_ar,
          price_egp: Number(pendingPlan.price_egp),
        }
      : null

  const bizRow = biz as {
    trial_used: boolean
    owner_profile_id: string | null
    is_published: boolean
  } | null

  const trial_available =
    atomicTrialRuntimeReady &&
    canStartSellerTrial({
      isPublished: bizRow?.is_published === true,
      ownerProfileId: bizRow?.owner_profile_id ?? null,
      trialUsed: bizRow?.trial_used !== false,
      hasPendingRequest: pending !== null,
      currentSubscription: current
        ? {
            status: current.status,
            planCode: (current.plan as { code?: string | null } | null)?.code ?? null,
            planPriceEgp:
              (current.plan as { price_egp?: number | string | null } | null)?.price_egp ?? null,
          }
        : null,
    })

  if (sub) {
    return { ...sub, trial_available, pending_request: pendingRequest }
  }

  return {
    id: '',
    status: 'none',
    is_trial: false,
    starts_at: '',
    expires_at: null,
    plan: null,
    trial_available,
    pending_request: pendingRequest,
  }
}

// ─── Stats ───
export async function getMerchantStats(businessId: string): Promise<MerchantStats> {
  const supabase = await createClient()

  const now = new Date()
  // Dashboard "today" follows Cairo business time, not the Vercel runtime timezone.
  // If conversion fails, fail closed at now instead of including earlier events.
  const todayStart = (getCairoDayStart(now) ?? now).toISOString()
  const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString()
  const monthStart = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString()

  const [
    viewsTodayResult,
    viewsWeekResult,
    viewsMonthResult,
    ordersTodayResult,
    ordersWeekResult,
    ordersTotalResult,
    reviewsCountResult,
  ] = await Promise.all([
    supabase
      .from('page_view_events')
      .select('*', { count: 'exact', head: true })
      .eq('business_id', businessId)
      .gte('occurred_at', todayStart),
    supabase
      .from('page_view_events')
      .select('*', { count: 'exact', head: true })
      .eq('business_id', businessId)
      .gte('occurred_at', weekStart),
    supabase
      .from('page_view_events')
      .select('*', { count: 'exact', head: true })
      .eq('business_id', businessId)
      .gte('occurred_at', monthStart),
    supabase
      .from('order_requests')
      .select('*', { count: 'exact', head: true })
      .eq('business_id', businessId)
      .gte('created_at', todayStart),
    supabase
      .from('order_requests')
      .select('*', { count: 'exact', head: true })
      .eq('business_id', businessId)
      .gte('created_at', weekStart),
    supabase
      .from('order_requests')
      .select('*', { count: 'exact', head: true })
      .eq('business_id', businessId),
    supabase
      .from('business_reviews')
      .select('*', { count: 'exact', head: true })
      .eq('business_id', businessId),
  ])

  const message = 'تعذر تحميل مؤشرات نشاطك. حاول إعادة تحميل الصفحة.'
  for (const result of [
    viewsTodayResult,
    viewsWeekResult,
    viewsMonthResult,
    ordersTodayResult,
    ordersWeekResult,
    ordersTotalResult,
    reviewsCountResult,
  ]) {
    requireSuccessfulQuery(result, message)
  }

  return {
    viewsToday: viewsTodayResult.count ?? 0,
    viewsWeek: viewsWeekResult.count ?? 0,
    viewsMonth: viewsMonthResult.count ?? 0,
    ordersToday: ordersTodayResult.count ?? 0,
    ordersWeek: ordersWeekResult.count ?? 0,
    ordersTotal: ordersTotalResult.count ?? 0,
    reviewsCount: reviewsCountResult.count ?? 0,
  }
}

// ─── Orders ───
export type MerchantOrder = {
  id: string
  order_code: string
  status: string
  items: string | null
  notes: string | null
  customer_name: string | null
  customer_phone: string | null
  created_at: string
  attachments: OrderAttachmentPreview[]
  buyerAccountLinked: boolean
  buyerPhoneVerified: boolean | null
  buyerCompletedOrders: number | null
}

type MerchantOrderRow = Omit<
  MerchantOrder,
  'buyerAccountLinked' | 'buyerPhoneVerified' | 'buyerCompletedOrders' | 'attachments'
> & {
  customer_profile_id: string | null
  attachments: unknown
}

export async function getMerchantOrders(businessId: string, limit = 50): Promise<MerchantOrder[]> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user || user.is_anonymous) return []

  // Verify ownership before any privileged lookup of buyer verification/history.
  const ownershipResult = await supabase
    .from('businesses')
    .select('id')
    .eq('id', businessId)
    .eq('owner_profile_id', user.id)
    .maybeSingle()
  const ownedBusiness = requireSuccessfulQuery(
    ownershipResult,
    'تعذر التحقق من ملكية النشاط. حاول إعادة تحميل الصفحة.',
  )
  if (!ownedBusiness) return []

  const ordersResult = await supabase
    .from('order_requests')
    .select(
      'id, order_code, status, items, notes, customer_name, customer_phone, created_at, customer_profile_id, attachments',
    )
    .eq('business_id', businessId)
    .order('created_at', { ascending: false })
    .limit(limit)
  const data =
    requireSuccessfulQuery(ordersResult, 'تعذر تحميل الطلبات الحالية. حاول إعادة تحميل الصفحة.') ??
    []

  const rows = (data ?? []) as unknown as MerchantOrderRow[]
  const buyerIds = [
    ...new Set(rows.map((row) => row.customer_profile_id).filter((id): id is string => !!id)),
  ]
  const phoneVerified = new Map<string, boolean>()
  const completedOrders = new Map<string, number>()
  let phoneVerificationAvailable = true
  let completedStatsAvailable = true

  if (buyerIds.length > 0) {
    try {
      const service = createServiceClient()
      const [{ data: profiles, error: profileError }, { data: stats, error: statsError }] =
        await Promise.all([
          service.from('profiles').select('id, phone_verified_at').in('id', buyerIds),
          service
            .from('customer_order_stats')
            .select('profile_id, successful_orders')
            .in('profile_id', buyerIds),
        ])
      if (profileError) {
        phoneVerificationAvailable = false
      } else {
        for (const profile of profiles ?? [])
          phoneVerified.set(profile.id as string, !!profile.phone_verified_at)
      }
      if (statsError) {
        completedStatsAvailable = false
      } else {
        for (const row of stats ?? [])
          completedOrders.set(
            row.profile_id as string,
            Math.max(0, Number(row.successful_orders) || 0),
          )
      }
    } catch {
      // Do not convert lookup failures into negative claims about a buyer.
      phoneVerificationAvailable = false
      completedStatsAvailable = false
    }
  }

  return rows.map((row) => ({
    id: row.id,
    order_code: row.order_code,
    status: row.status,
    items: row.items,
    notes: row.notes,
    customer_name: row.customer_name,
    customer_phone: row.customer_phone,
    created_at: row.created_at,
    attachments: toOrderAttachmentPreviews(row.attachments),
    buyerAccountLinked: !!row.customer_profile_id,
    buyerPhoneVerified:
      row.customer_profile_id &&
      phoneVerificationAvailable &&
      phoneVerified.has(row.customer_profile_id)
        ? phoneVerified.get(row.customer_profile_id)!
        : null,
    buyerCompletedOrders:
      row.customer_profile_id && completedStatsAvailable
        ? (completedOrders.get(row.customer_profile_id) ?? 0)
        : null,
  }))
}

// ═══════════════════════════════════════════════════════════
// Merchant — Offers
// ═══════════════════════════════════════════════════════════

export type MerchantOffer = {
  id: string
  title: string
  description: string | null
  price: number | null
  image_url: string | null
  starts_at: string | null
  ends_at: string | null
  is_published: boolean
  created_at: string
}

export async function getMerchantOffers(businessId: string): Promise<MerchantOffer[]> {
  const supabase = await createClient()
  const result = await supabase
    .from('offers')
    .select(
      'id, title, description, price, image_url, starts_at, ends_at, is_published, created_at',
    )
    .eq('business_id', businessId)
    .order('created_at', { ascending: false })
    .limit(100)

  return (requireSuccessfulQuery(result, 'تعذر تحميل عروض نشاطك. حاول إعادة تحميل الصفحة.') ??
    []) as MerchantOffer[]
}

// ═══════════════════════════════════════════════════════════
// Branches (فروع النشاط)
// ═══════════════════════════════════════════════════════════

export type MerchantBranch = {
  id: string
  business_id: string
  name: string
  area: string
  address_text: string | null
  latitude: number | null
  longitude: number | null
  phone: string | null
  whatsapp: string | null
  is_primary: boolean
  is_active: boolean
  sort_order: number
}

export async function getMyBranches(businessId: string): Promise<MerchantBranch[]> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user || user.is_anonymous) return []

  // Prove ownership with the registered signed-in session before using service-role access
  // to read private phone/WhatsApp fields that must not be publicly selectable.
  const ownershipResult = await supabase
    .from('businesses')
    .select('id')
    .eq('id', businessId)
    .eq('owner_profile_id', user.id)
    .maybeSingle()
  const ownedBusiness = requireSuccessfulQuery(
    ownershipResult,
    'تعذر التحقق من ملكية النشاط. حاول إعادة تحميل الصفحة.',
  )

  if (!ownedBusiness) return []

  let adminDb: ReturnType<typeof createServiceClient>
  try {
    adminDb = createServiceClient()
  } catch {
    throw new Error('تعذر تجهيز اتصال آمن لقراءة فروع نشاطك. حاول إعادة تحميل الصفحة.')
  }

  const result = await adminDb
    .from('business_branches')
    .select(
      'id, business_id, name, area, address_text, latitude, longitude, phone, whatsapp, is_primary, is_active, sort_order',
    )
    .eq('business_id', businessId)
    .order('is_primary', { ascending: false })
    .order('sort_order', { ascending: true })

  return (requireSuccessfulQuery(result, 'تعذر تحميل فروع نشاطك. حاول إعادة تحميل الصفحة.') ??
    []) as MerchantBranch[]
}

export type MerchantOrderFlow = {
  pending: number
  in_progress: number
  avg_rating: number | null
  rated_count: number
}

export async function getMerchantOrderFlow(businessId: string): Promise<MerchantOrderFlow> {
  const supabase = await createClient()

  const [pendingResult, inProgressResult, ratingsResult] = await Promise.all([
    supabase
      .from('order_requests')
      .select('id', { count: 'exact', head: true })
      .eq('business_id', businessId)
      .in('status', ['sent', 'seen']),
    supabase
      .from('order_requests')
      .select('id', { count: 'exact', head: true })
      .eq('business_id', businessId)
      .in('status', ['accepted', 'preparing', 'on_way']),
    supabase
      .from('order_requests')
      .select('feedback_rating')
      .eq('business_id', businessId)
      .eq('status', 'delivered')
      .not('feedback_rating', 'is', null)
      .limit(100),
  ])

  const message = 'تعذر تحميل حالة الطلبات والتقييمات. حاول إعادة تحميل الصفحة.'
  const ratings = requireSuccessfulQuery(ratingsResult, message) ?? []
  requireSuccessfulQuery(pendingResult, message)
  requireSuccessfulQuery(inProgressResult, message)

  const ratingsList = ratings
    .map((row) => row.feedback_rating as number | null)
    .filter((rating): rating is number => typeof rating === 'number' && Number.isFinite(rating))

  const averageRating =
    ratingsList.length > 0
      ? Math.round(
          (ratingsList.reduce((total, rating) => total + rating, 0) / ratingsList.length) * 10,
        ) / 10
      : null

  return {
    pending: pendingResult.count ?? 0,
    in_progress: inProgressResult.count ?? 0,
    avg_rating: averageRating,
    rated_count: ratingsList.length,
  }
}
