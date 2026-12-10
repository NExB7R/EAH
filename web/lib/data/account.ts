import { createClient } from '@/lib/supabase/server'
import { requireSuccessfulQuery } from './query-result'
import { createServiceClient } from '@/lib/supabase/service'
import type { Business } from './businesses'
import { toOrderAttachmentPreviews } from '@/lib/data/order-attachments'
import type { OrderAttachmentPreview } from '@/lib/types/order-attachments'

// ═══════════════════════════════════════════════════════════
// EAH — Account Data Fetchers
// ═══════════════════════════════════════════════════════════

export type AccountStats = {
  favoritesCount: number
  followsCount: number
  ordersCount: number
  pointsBalance: number
  unreadNotifs: number
}

export type FavoriteItem = {
  id: string
  created_at: string
  business: Pick<
    Business,
    'id' | 'slug' | 'name' | 'area' | 'cover_image_url' | 'business_type' | 'is_open'
  >
}

export type FollowItem = FavoriteItem

export type OrderItem = {
  id: string
  order_code: string
  status: string
  items: string | null
  notes: string | null
  customer_name: string | null
  customer_phone: string | null
  created_at: string
  delivered_at: string | null
  expected_delivery_at: string | null
  feedback_due_at: string | null
  feedback_rating: number | null
  feedback_issue_type: string | null
  feedback_sent_at: string | null
  payment_method: string | null
  delivery_address: string | null
  secondary_phone: string | null
  attachments: OrderAttachmentPreview[]
  business: { slug: string; name: string; area: string | null } | null
}

export type PointLogItem = {
  id: string
  delta: number
  reason: string
  balance_after: number
  created_at: string
}

type PublicBusinessCardRow = Pick<
  Business,
  'id' | 'slug' | 'name' | 'area' | 'cover_image_url' | 'business_type' | 'is_open'
>

async function getPublishedBusinessCards(
  businessIds: string[],
): Promise<Map<string, PublicBusinessCardRow>> {
  const ids = [...new Set(businessIds)].filter(Boolean)
  if (ids.length === 0) return new Map()

  const privileged = createServiceClient()
  const { data, error } = await privileged
    .from('businesses')
    .select('id, slug, name, area, cover_image_url, business_type, is_open')
    .in('id', ids)
    .eq('is_published', true)
    .not('slug', 'ilike', 'demo-%')
    .not('slug', 'ilike', 'qa-test-%')
    .not('slug', 'ilike', 'eah-qa-test-%')

  if (error) {
    throw new Error('تعذر تحميل بيانات الأنشطة المرتبطة بحسابك. حاول إعادة تحميل الصفحة.')
  }

  return new Map(
    ((data ?? []) as unknown as PublicBusinessCardRow[]).map((business) => [
      business.id,
      business,
    ]),
  )
}

export type NotificationItem = {
  id: string
  notification_type: string
  title: string
  body: string | null
  deep_link: string | null
  read_at: string | null
  created_at: string
}

// ─── Stats ───
export async function getAccountStats(userId: string): Promise<AccountStats> {
  const supabase = await createClient()

  const [
    favoritesResult,
    followsResult,
    ordersResult,
    pointsResult,
    unreadNotifsResult,
  ] = await Promise.all([
    supabase.from('favorites').select('*', { count: 'exact', head: true }).eq('user_id', userId),
    supabase
      .from('business_follows')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId),
    supabase
      .from('order_requests')
      .select('*', { count: 'exact', head: true })
      .eq('customer_profile_id', userId),
    supabase
      .from('points_log')
      .select('balance_after')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .is('read_at', null)
      .not('notification_type', 'in', '("system","admin","announcement")'),
  ])

  const message = 'تعذر تحميل ملخص حسابك. حاول إعادة تحميل الصفحة.'
  for (const result of [
    favoritesResult,
    followsResult,
    ordersResult,
    unreadNotifsResult,
  ]) {
    requireSuccessfulQuery(result, message)
  }

  const pointsRow = requireSuccessfulQuery(pointsResult, message)

  return {
    favoritesCount: favoritesResult.count ?? 0,
    followsCount: followsResult.count ?? 0,
    ordersCount: ordersResult.count ?? 0,
    pointsBalance: pointsRow?.balance_after ?? 0,
    unreadNotifs: unreadNotifsResult.count ?? 0,
  }
}

// ─── Favorites ───
export async function getFavorites(userId: string): Promise<FavoriteItem[]> {
  const supabase = await createClient()
  const result = await supabase
    .from('favorites')
    .select('business_id, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  const data =
    requireSuccessfulQuery(
      result,
      'تعذر تحميل المفضلة. حاول إعادة تحميل الصفحة.',
    ) ?? []
  if (data.length === 0) return []
  const businessMap = await getPublishedBusinessCards(
    data.map((row) => (row as { business_id: string }).business_id),
  )

  return data.flatMap((row) => {
    const businessId = (row as { business_id: string }).business_id
    const business = businessMap.get(businessId)
    return business
      ? [{ id: business.id, created_at: row.created_at, business }]
      : []
  })
}

// ─── Following ───
export async function getFollowing(userId: string): Promise<FollowItem[]> {
  const supabase = await createClient()
  const result = await supabase
    .from('business_follows')
    .select('business_id, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  const data =
    requireSuccessfulQuery(
      result,
      'تعذر تحميل الأنشطة التي تتابعها. حاول إعادة تحميل الصفحة.',
    ) ?? []
  if (data.length === 0) return []
  const businessMap = await getPublishedBusinessCards(
    data.map((row) => (row as { business_id: string }).business_id),
  )

  return data.flatMap((row) => {
    const businessId = (row as { business_id: string }).business_id
    const business = businessMap.get(businessId)
    return business
      ? [{ id: business.id, created_at: row.created_at, business }]
      : []
  })
}

// ─── Orders ───
export async function getOrders(userId: string): Promise<OrderItem[]> {
  const supabase = await createClient()
  const result = await supabase
    .from('order_requests')
    .select(
      'id, order_code, status, items, notes, customer_name, customer_phone, created_at, delivered_at, feedback_rating, feedback_text, feedback_issue_type, feedback_sent_at, payment_method, delivery_address, secondary_phone, attachments, business_id',
    )
    .eq('customer_profile_id', userId)
    .order('created_at', { ascending: false })

  const data =
    requireSuccessfulQuery(result, 'تعذر تحميل طلباتك. حاول إعادة تحميل الصفحة.') ?? []
  if (data.length === 0) return []

  const privileged = createServiceClient()
  const businessIds = [...new Set(data.map((row) => row.business_id).filter(Boolean))]
  const { data: businesses, error: businessError } = businessIds.length
    ? await privileged
        .from('businesses')
        .select('id, slug, name, area')
        .in('id', businessIds)
        .not('slug', 'ilike', 'demo-%')
        .not('slug', 'ilike', 'qa-test-%')
        .not('slug', 'ilike', 'eah-qa-test-%')
    : { data: [], error: null }

  if (businessError) {
    console.error('[account] order business labels lookup failed:', businessError.message)
  }
  const businessMap = new Map(
    (businesses ?? []).map((business) => [
      business.id,
      { slug: business.slug, name: business.name, area: business.area },
    ]),
  )

  return data.map((row) => ({
    ...row,
    attachments: toOrderAttachmentPreviews(row.attachments),
    business: businessMap.get(row.business_id) ?? null,
  })) as unknown as OrderItem[]
}

// ─── Points ───
export async function getPointsLog(userId: string, limit = 50): Promise<PointLogItem[]> {
  const supabase = await createClient()
  const result = await supabase
    .from('points_log')
    .select('id, delta, reason, balance_after, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit)

  return (requireSuccessfulQuery(
    result,
    'تعذر تحميل سجل النقاط. حاول إعادة تحميل الصفحة.',
  ) ?? []) as PointLogItem[]
}

// ─── Notifications ───
export async function getNotifications(userId: string, limit = 50): Promise<NotificationItem[]> {
  const supabase = await createClient()
  const result = await supabase
    .from('notifications')
    .select('id, notification_type, title, body, deep_link, read_at, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit)

  return (requireSuccessfulQuery(
    result,
    'تعذر تحميل إشعاراتك. حاول إعادة تحميل الصفحة.',
  ) ?? []) as NotificationItem[]
}

// ─── Profile (Full) — عبر RPC (SECURITY DEFINER) ───
// السبب: الأعمدة الحساسة (phone, phone_e164, default_address) ممنوعة من SELECT مباشر
// RPC بيتحقق من auth.uid() ويرجّع بيانات صاحب الحساب فقط
export type FullProfile = {
  id: string
  display_name: string
  phone: string | null
  phone_e164: string | null
  phone_verified_at: string | null
  verified_at?: string | null // RPC قد لا يُرجعه — optional
  avatar_url: string | null
  bio: string | null
  gender: string | null
  default_area: string | null
  default_address: string | null
  default_latitude: number | null
  default_longitude: number | null
  referral_code: string | null
  trust_score: number
  trust_tier: string
  is_premium: boolean
  premium_until: string | null
  display_name_mode: string
  alias: string | null
  hide_avatar: boolean
  hide_favorites: boolean
  hide_following: boolean
  streak_days: number
  streak_last_date: string | null
  legend_points: number
  created_at: string
}

export async function getFullProfile(_userId: string): Promise<FullProfile | null> {
  void _userId // الـ RPC بيعتمد على auth.uid() — مش محتاج userId
  const supabase = await createClient()
  const profileResult = await supabase.rpc('get_my_profile').maybeSingle()
  const data = requireSuccessfulQuery(
    profileResult,
    'تعذر تحميل ملفك الشخصي. حاول إعادة تحميل الصفحة.',
  )
  if (!data) return null

  // RPC لا يرجع verified_at — نجلبها باستعلام منفصل
  const { data: auth } = await supabase.auth.getUser()
  if (!auth.user) return data as FullProfile

  const extraResult = await supabase
    .from('profiles')
    .select('verified_at')
    .eq('id', auth.user.id)
    .maybeSingle()
  const extra = requireSuccessfulQuery(
    extraResult,
    'تعذر تحميل حالة توثيق حسابك. حاول إعادة تحميل الصفحة.',
  )

  return {
    ...(data as FullProfile),
    verified_at: extra?.verified_at ?? null,
  }
}

// ─── Favorites Set (for home / cards) ───
export async function getFavoriteIds(userId: string): Promise<Set<string>> {
  const supabase = await createClient()
  const result = await supabase.from('favorites').select('business_id').eq('user_id', userId)
  const data =
    requireSuccessfulQuery(result, 'تعذر تحميل المفضلة. حاول إعادة تحميل الصفحة.') ?? []
  return new Set(data.map((r) => r.business_id as string))
}
