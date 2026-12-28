import { unstable_cache } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { createAdminServiceClient } from '@/lib/auth/admin-service'
import 'server-only'
import { requireSuccessfulCountQuery, requireSuccessfulQuery } from './query-result'

// ═══════════════════════════════════════════════════════════
// EAH — Admin Data
// ═══════════════════════════════════════════════════════════

export type AdminStats = {
  totalBusinesses: number
  pendingBusinesses: number
  publishedBusinesses: number
  totalUsers: number
  totalOrders: number
  totalReviews: number
}

export type PendingBusiness = {
  id: string
  name: string
  slug: string
  business_type: string
  custom_business_type?: string | null
  area: string | null
  city?: string | null
  address_text?: string | null
  latitude?: number | null
  longitude?: number | null
  cover_image_url: string | null
  logo_url?: string | null
  description: string | null
  hook?: string | null
  working_hours?: Record<string, unknown> | null
  created_at: string
  is_published: boolean
  is_open?: boolean
  is_verified?: boolean
  accepts_orders?: boolean
  accepts_whatsapp_orders?: boolean
  branches_count?: number
  offers_count?: number
  rating_count?: number
  rejection_reason: string | null
  rejected_at: string | null
  business_type_status: 'pending' | 'approved' | 'rejected' | null
  source: 'merchant' | 'admin'
  trial_used: boolean
  owner: { display_name: string; phone: string | null } | null
}

export type BusinessStatus = 'pending' | 'published' | 'rejected' | 'admin_owned' | 'all'

export async function getAdminStats(): Promise<AdminStats> {
  const adminProfiles = await createAdminServiceClient()

  const [
    totalBusinessesResult,
    pendingBusinessesResult,
    publishedBusinessesResult,
    totalUsersResult,
    totalOrdersResult,
    totalReviewsResult,
  ] = await Promise.all([
    adminProfiles.from('businesses').select('id', { count: 'exact', head: true }),
    adminProfiles
      .from('businesses')
      .select('id', { count: 'exact', head: true })
      .eq('is_published', false)
      .is('rejected_at', null),
    adminProfiles
      .from('businesses')
      .select('id', { count: 'exact', head: true })
      .eq('is_published', true),
    adminProfiles.from('profiles').select('id', { count: 'exact', head: true }),
    adminProfiles.from('order_requests').select('id', { count: 'exact', head: true }),
    adminProfiles.from('business_reviews').select('id', { count: 'exact', head: true }),
  ])

  const message = 'تعذر تحميل مؤشرات لوحة الإدارة. حاول إعادة تحميل الصفحة.'
  for (const result of [
    totalBusinessesResult,
    pendingBusinessesResult,
    publishedBusinessesResult,
    totalUsersResult,
    totalOrdersResult,
    totalReviewsResult,
  ]) {
    requireSuccessfulQuery(result, message)
  }

  return {
    totalBusinesses: totalBusinessesResult.count ?? 0,
    pendingBusinesses: pendingBusinessesResult.count ?? 0,
    publishedBusinesses: publishedBusinessesResult.count ?? 0,
    totalUsers: totalUsersResult.count ?? 0,
    totalOrders: totalOrdersResult.count ?? 0,
    totalReviews: totalReviewsResult.count ?? 0,
  }
}

export async function getBusinessesByStatus(
  status: BusinessStatus = 'pending',
  limit = 100,
): Promise<PendingBusiness[]> {
  const supabase = await createClient()
  const adminProfiles = await createAdminServiceClient()

  let query = adminProfiles
    .from('businesses')
    .select(
      'id, name, slug, business_type, custom_business_type, area, cover_image_url, description, created_at, is_published, rejection_reason, rejected_at, business_type_status, source, trial_used',
    )
    .order('created_at', { ascending: false })
    .limit(limit)

  if (status === 'pending') {
    query = query.eq('is_published', false).is('rejected_at', null)
  } else if (status === 'published') {
    query = query.eq('is_published', true)
  } else if (status === 'rejected') {
    query = query.not('rejected_at', 'is', null)
  } else if (status === 'admin_owned') {
    query = query.eq('source', 'admin')
  }

  const businessResult = await query
  const businesses = requireSuccessfulQuery(
    businessResult,
    'تعذر تحميل قائمة الأنشطة الإدارية. حاول إعادة تحميل الصفحة.',
  )

  if (!businesses || businesses.length === 0) return []

  // 2. أصحاب الأنشطة عبر RPC (يسمح للأدمن يشوف phone)
  const ownersResult = await supabase.rpc('admin_get_business_owners')
  const owners = requireSuccessfulQuery(
    ownersResult,
    'تعذر تحميل بيانات ملكية الأنشطة. حاول إعادة تحميل الصفحة.',
  )

  const ownersMap = new Map<string, { display_name: string; phone: string | null }>()
  for (const o of owners ?? []) {
    ownersMap.set(o.business_id, {
      display_name: o.owner_name,
      phone: o.owner_phone,
    })
  }

  return businesses.map((b) => ({
    ...b,
    owner: ownersMap.get(b.id) ?? null,
  })) as PendingBusiness[]
}

// ═══════════════════════════════════════════════════════════
// Admin — Recent activity (last 24h)
// ═══════════════════════════════════════════════════════════

export type AdminRecent = {
  newBusinesses: number
  newUsers: number
  newOrders: number
  newReviews: number
}

export async function getAdminRecent(): Promise<AdminRecent> {
  const adminProfiles = await createAdminServiceClient()
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()

  const [newBusinessesResult, newUsersResult, newOrdersResult, newReviewsResult] =
    await Promise.all([
      adminProfiles
        .from('businesses')
        .select('id', { count: 'exact', head: true })
        .gte('created_at', since),
      adminProfiles
        .from('profiles')
        .select('id', { count: 'exact', head: true })
        .gte('created_at', since),
      adminProfiles
        .from('order_requests')
        .select('id', { count: 'exact', head: true })
        .gte('created_at', since),
      adminProfiles
        .from('business_reviews')
        .select('id', { count: 'exact', head: true })
        .gte('created_at', since),
    ])

  const message = 'تعذر تحميل ملخص نشاط آخر 24 ساعة. حاول إعادة تحميل الصفحة.'
  for (const result of [newBusinessesResult, newUsersResult, newOrdersResult, newReviewsResult]) {
    requireSuccessfulQuery(result, message)
  }

  return {
    newBusinesses: newBusinessesResult.count ?? 0,
    newUsers: newUsersResult.count ?? 0,
    newOrders: newOrdersResult.count ?? 0,
    newReviews: newReviewsResult.count ?? 0,
  }
}

// ═══════════════════════════════════════════════════════════
// Admin — Featured Businesses
// ═══════════════════════════════════════════════════════════

export type FeaturedBusiness = {
  id: string
  name: string
  slug: string
  business_type: string
  area: string | null
  cover_image_url: string | null
  is_published: boolean
  is_featured: boolean
  featured_pin: boolean
  featured_order: number
  featured_until: string | null
  created_at: string
}

export async function getFeaturedBusinesses(): Promise<FeaturedBusiness[]> {
  const service = createServiceClient()
  const { data, error } = await service
    .from('businesses')
    .select(
      'id, name, slug, business_type, area, cover_image_url, is_published, is_featured, featured_pin, featured_order, featured_until, created_at',
    )
    .eq('is_published', true)
    .not('slug', 'ilike', 'demo-%')
    .not('slug', 'ilike', 'qa-test-%')
    .not('slug', 'ilike', 'eah-qa-test-%')
    .order('is_featured', { ascending: false })
    .order('featured_pin', { ascending: false })
    .order('featured_order', { ascending: true })
    .order('created_at', { ascending: false })
    .limit(200)

  if (error) {
    console.error('[featured] public business lookup failed:', error.message)
    return []
  }
  return (data ?? []) as FeaturedBusiness[]
}

export async function getAdminFeaturedBusinesses(): Promise<FeaturedBusiness[]> {
  const adminProfiles = await createAdminServiceClient()
  const result = await adminProfiles
    .from('businesses')
    .select(
      'id, name, slug, business_type, area, cover_image_url, is_published, is_featured, featured_pin, featured_order, featured_until, created_at',
    )
    .or('is_featured.eq.true,is_published.eq.true')
    .order('is_featured', { ascending: false })
    .order('featured_pin', { ascending: false })
    .order('featured_order', { ascending: true })
    .order('created_at', { ascending: false })
    .limit(200)

  const data = requireSuccessfulQuery(
    result,
    'تعذر تحميل الأنشطة المميزة للإدارة. حاول إعادة تحميل الصفحة.',
  )
  return (data ?? []) as FeaturedBusiness[]
}

// ═══════════════════════════════════════════════════════════
// Admin — Audience Targeting
// ═══════════════════════════════════════════════════════════

export type AudienceType = 'all' | 'customers' | 'merchants' | 'verified' | 'premium'

export type AudienceCount = {
  type: AudienceType
  label: string
  count: number
}

export async function getAudienceCounts(): Promise<AudienceCount[]> {
  const adminProfiles = await createAdminServiceClient()

  const [allResult, customersResult, merchantsResult, verifiedResult, premiumResult] =
    await Promise.all([
      adminProfiles.from('profiles').select('id', { count: 'exact', head: true }),
      adminProfiles
        .from('user_roles')
        .select('user_id', { count: 'exact', head: true })
        .eq('role', 'customer'),
      adminProfiles
        .from('user_roles')
        .select('user_id', { count: 'exact', head: true })
        .eq('role', 'merchant'),
      adminProfiles
        .from('profiles')
        .select('id', { count: 'exact', head: true })
        .not('phone_verified_at', 'is', null),
      adminProfiles
        .from('profiles')
        .select('id', { count: 'exact', head: true })
        .eq('is_premium', true),
    ])

  const message = 'تعذر تحميل أعداد فئات المستخدمين. حاول إعادة تحميل الصفحة.'
  if (
    [allResult, customersResult, merchantsResult, verifiedResult, premiumResult].some(
      (result) => result.error,
    )
  ) {
    throw new Error(message)
  }

  return [
    { type: 'all', label: 'كل المستخدمين', count: allResult.count ?? 0 },
    { type: 'customers', label: 'المستخدمون العاديون', count: customersResult.count ?? 0 },
    { type: 'merchants', label: 'أصحاب الأنشطة', count: merchantsResult.count ?? 0 },
    { type: 'verified', label: 'الموثقين', count: verifiedResult.count ?? 0 },
    { type: 'premium', label: 'المميزين', count: premiumResult.count ?? 0 },
  ]
}

export async function getUserIdsForAudience(type: AudienceType): Promise<string[]> {
  const adminProfiles = await createAdminServiceClient()
  const pageSize = 500
  const userIds: string[] = []

  if (type === 'customers' || type === 'merchants') {
    const role = type === 'customers' ? 'customer' : 'merchant'
    let afterUserId: string | null = null

    while (true) {
      let query = adminProfiles
        .from('user_roles')
        .select('user_id')
        .eq('role', role)
        .order('user_id', { ascending: true })
        .limit(pageSize)
      if (afterUserId) query = query.gt('user_id', afterUserId)

      const { data, error } = await query
      if (error) throw new Error('تعذر تجهيز قائمة مستلمي الإشعار. حاول مرة أخرى.')

      const page = data ?? []
      userIds.push(...page.map((row) => row.user_id))
      if (page.length < pageSize) break
      afterUserId = page[page.length - 1]?.user_id ?? null
      if (!afterUserId) break
    }

    return userIds
  }

  let afterUserId: string | null = null
  while (true) {
    let query = adminProfiles
      .from('profiles')
      .select('id')
      .order('id', { ascending: true })
      .limit(pageSize)
    if (type === 'verified') query = query.not('phone_verified_at', 'is', null)
    if (type === 'premium') query = query.eq('is_premium', true)
    if (afterUserId) query = query.gt('id', afterUserId)

    const { data, error } = await query
    if (error) throw new Error('تعذر تجهيز قائمة مستلمي الإشعار. حاول مرة أخرى.')

    const page = data ?? []
    userIds.push(...page.map((row) => row.id))
    if (page.length < pageSize) break
    afterUserId = page[page.length - 1]?.id ?? null
    if (!afterUserId) break
  }

  return userIds
}

// ═══════════════════════════════════════════════════════════
// Admin — Audit Logs
// ═══════════════════════════════════════════════════════════

export type AuditLog = {
  id: string
  actor_user_id: string | null
  action: string
  entity_type: string | null
  entity_id: string | null
  metadata: Record<string, unknown>
  created_at: string
  actor: { display_name: string } | null
}

export async function getAuditLogs(limit = 100, action?: string): Promise<AuditLog[]> {
  const adminProfiles = await createAdminServiceClient()
  let q = adminProfiles
    .from('audit_logs')
    .select('id, actor_user_id, action, entity_type, entity_id, metadata, created_at')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (action) q = q.eq('action', action)

  const logsResult = await q
  const logs = requireSuccessfulQuery(
    logsResult,
    'تعذر تحميل سجل التدقيق. حاول إعادة تحميل الصفحة.',
  )
  if (!logs || logs.length === 0) return []

  // جيب أسماء الأدمن
  const userIds = [...new Set(logs.map((l) => l.actor_user_id).filter(Boolean))] as string[]
  const profilesResult = userIds.length
    ? await adminProfiles.from('profiles').select('id, display_name').in('id', userIds)
    : { data: [], error: null }
  const profiles = requireSuccessfulQuery(
    profilesResult,
    'تعذر تحميل أسماء منفذي الإجراءات. حاول إعادة تحميل الصفحة.',
  )

  const namesMap = new Map((profiles ?? []).map((p) => [p.id, p.display_name]))

  return logs.map((l) => ({
    ...l,
    metadata: (l.metadata ?? {}) as Record<string, unknown>,
    actor: l.actor_user_id ? { display_name: namesMap.get(l.actor_user_id) ?? '—' } : null,
  })) as AuditLog[]
}

// ═══════════════════════════════════════════════════════════
// Admin — Analytics
// ═══════════════════════════════════════════════════════════

export type AnalyticsSummary = {
  viewsToday: number
  viewsWeek: number
  viewsMonth: number
  uniquesToday: number
  uniquesWeek: number
  uniquesMonth: number
}

export type TopPage = {
  path: string
  count: number
}

export type TopBusiness = {
  id: string
  name: string
  slug: string
  count: number
}

export type ReferrerStat = {
  referrer: string
  count: number
}

export type DeviceStat = {
  device: string
  count: number
}

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  const adminProfiles = await createAdminServiceClient()
  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString()
  const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString()
  const monthStart = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString()

  const [
    viewsTodayResult,
    viewsWeekResult,
    viewsMonthResult,
    todayRawResult,
    weekRawResult,
    monthRawResult,
  ] = await Promise.all([
    adminProfiles
      .from('page_view_events')
      .select('id', { count: 'exact', head: true })
      .gte('occurred_at', todayStart),
    adminProfiles
      .from('page_view_events')
      .select('id', { count: 'exact', head: true })
      .gte('occurred_at', weekStart),
    adminProfiles
      .from('page_view_events')
      .select('id', { count: 'exact', head: true })
      .gte('occurred_at', monthStart),
    adminProfiles
      .from('page_view_events')
      .select('visitor_id')
      .gte('occurred_at', todayStart)
      .limit(5000),
    adminProfiles
      .from('page_view_events')
      .select('visitor_id')
      .gte('occurred_at', weekStart)
      .limit(10000),
    adminProfiles
      .from('page_view_events')
      .select('visitor_id')
      .gte('occurred_at', monthStart)
      .limit(20000),
  ])

  const message = 'تعذر تحميل التحليلات. حاول إعادة تحميل الصفحة.'
  const viewsToday = requireSuccessfulCountQuery(viewsTodayResult, message)
  const viewsWeek = requireSuccessfulCountQuery(viewsWeekResult, message)
  const viewsMonth = requireSuccessfulCountQuery(viewsMonthResult, message)
  const todayRaw = requireSuccessfulQuery(todayRawResult, message) ?? []
  const weekRaw = requireSuccessfulQuery(weekRawResult, message) ?? []
  const monthRaw = requireSuccessfulQuery(monthRawResult, message) ?? []

  const uniq = (rows: { visitor_id: string }[]) => new Set(rows.map((r) => r.visitor_id)).size

  return {
    viewsToday: viewsToday.count ?? 0,
    viewsWeek: viewsWeek.count ?? 0,
    viewsMonth: viewsMonth.count ?? 0,
    uniquesToday: uniq(todayRaw),
    uniquesWeek: uniq(weekRaw),
    uniquesMonth: uniq(monthRaw),
  }
}

export async function getTopPages(days = 7, limit = 10): Promise<TopPage[]> {
  const supabase = await createClient()
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()

  const result = await supabase
    .from('page_view_events')
    .select('path')
    .gte('occurred_at', since)
    .limit(10000)

  const data = requireSuccessfulQuery(
    result,
    'تعذر تحميل أكثر الصفحات زيارة. حاول إعادة تحميل الصفحة.',
  )
  const counts = new Map<string, number>()
  for (const row of data ?? []) counts.set(row.path, (counts.get(row.path) ?? 0) + 1)

  return [...counts.entries()]
    .map(([path, count]) => ({ path, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
}

export async function getTopBusinesses(days = 7, limit = 10): Promise<TopBusiness[]> {
  const adminProfiles = await createAdminServiceClient()
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()

  const eventsResult = await adminProfiles
    .from('page_view_events')
    .select('business_id')
    .gte('occurred_at', since)
    .not('business_id', 'is', null)
    .limit(20000)
  const data = requireSuccessfulQuery(
    eventsResult,
    'تعذر تحميل أكثر الأنشطة زيارة. حاول إعادة تحميل الصفحة.',
  )

  const counts = new Map<string, number>()
  for (const row of data ?? []) {
    if (!row.business_id) continue
    counts.set(row.business_id, (counts.get(row.business_id) ?? 0) + 1)
  }

  const topIds = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit)
  if (topIds.length === 0) return []

  const businessResult = await adminProfiles
    .from('businesses')
    .select('id, name, slug')
    .in(
      'id',
      topIds.map(([id]) => id),
    )
    .not('slug', 'ilike', 'demo-%')
    .not('slug', 'ilike', 'qa-test-%')
    .not('slug', 'ilike', 'eah-qa-test-%')
  const businesses = requireSuccessfulQuery(
    businessResult,
    'تعذر تحميل بيانات الأنشطة الأكثر زيارة. حاول إعادة تحميل الصفحة.',
  )

  const bizMap = new Map((businesses ?? []).map((b) => [b.id, b]))
  return topIds
    .map(([id, count]) => {
      const b = bizMap.get(id)
      return b ? { id, name: b.name, slug: b.slug, count } : null
    })
    .filter((x): x is TopBusiness => x !== null)
}

export async function getReferrers(days = 7, limit = 6): Promise<ReferrerStat[]> {
  const supabase = await createClient()
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()

  const result = await supabase
    .from('page_view_events')
    .select('referrer')
    .gte('occurred_at', since)
    .not('referrer', 'is', null)
    .limit(10000)
  const data = requireSuccessfulQuery(result, 'تعذر تحميل مصادر الزيارات. حاول إعادة تحميل الصفحة.')

  const counts = new Map<string, number>()
  for (const row of data ?? []) {
    if (!row.referrer) continue
    let host = 'direct'
    try {
      host = new URL(row.referrer).hostname
    } catch {
      host = row.referrer.slice(0, 40)
    }
    counts.set(host, (counts.get(host) ?? 0) + 1)
  }

  return [...counts.entries()]
    .map(([referrer, count]) => ({ referrer, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
}

export async function getDevices(days = 7): Promise<DeviceStat[]> {
  const supabase = await createClient()
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()

  const result = await supabase
    .from('page_view_events')
    .select('device_type')
    .gte('occurred_at', since)
    .limit(10000)
  const data = requireSuccessfulQuery(
    result,
    'تعذر تحميل إحصائيات الأجهزة. حاول إعادة تحميل الصفحة.',
  )

  const counts = new Map<string, number>()
  for (const row of data ?? []) {
    const device = row.device_type ?? 'unknown'
    counts.set(device, (counts.get(device) ?? 0) + 1)
  }

  return [...counts.entries()]
    .map(([device, count]) => ({ device, count }))
    .sort((a, b) => b.count - a.count)
}

// ═══════════════════════════════════════════════════════════
// Admin — Reports
// ═══════════════════════════════════════════════════════════

export type ReportRow = {
  id: string
  reporter_id: string
  entity_type: string
  entity_id: string | null
  reason: string
  note: string | null
  status: string
  admin_note: string | null
  reviewed_by: string | null
  reviewed_at: string | null
  created_at: string
  reporter: { display_name: string } | null
}

export async function getReports(status: string = 'open'): Promise<ReportRow[]> {
  const adminProfiles = await createAdminServiceClient()
  let q = adminProfiles
    .from('reports')
    .select(
      'id, reporter_id, entity_type, entity_id, reason, note, status, admin_note, reviewed_by, reviewed_at, created_at',
    )
    .order('created_at', { ascending: false })
    .limit(100)

  if (status === 'open') q = q.in('status', ['pending', 'reviewing'])
  else if (status !== 'all') q = q.eq('status', status)

  const reportsResult = await q
  const reports =
    requireSuccessfulQuery(reportsResult, 'تعذر تحميل البلاغات. حاول إعادة تحميل الصفحة.') ?? []
  if (reports.length === 0) return []

  const reporterIds = [...new Set(reports.map((r) => r.reporter_id))]
  const profilesResult = await adminProfiles
    .from('profiles')
    .select('id, display_name')
    .in('id', reporterIds)
  const profiles = requireSuccessfulQuery(
    profilesResult,
    'تعذر تحميل بيانات أصحاب البلاغات. حاول إعادة تحميل الصفحة.',
  )

  const namesMap = new Map((profiles ?? []).map((p) => [p.id, p.display_name]))

  return reports.map((r) => ({
    ...r,
    reporter: { display_name: namesMap.get(r.reporter_id) ?? '—' },
  })) as ReportRow[]
}

// ═══════════════════════════════════════════════════════════
// Admin — Badges (counts للـ sidebar + dashboard)
// ═══════════════════════════════════════════════════════════

export type AdminBadges = {
  pendingBusinesses: number
  flaggedReviews: number
  openReports: number
  pendingSubscriptions: number
}

export const getAdminBadges = unstable_cache(
  async (): Promise<AdminBadges> => {
    const { createServiceClient } = await import('@/lib/supabase/service')
    const supabase = createServiceClient()
    const [
      pendingBusinessesResult,
      flaggedReviewsResult,
      openReportsResult,
      pendingSubscriptionsResult,
    ] = await Promise.all([
      supabase
        .from('businesses')
        .select('*', { count: 'exact', head: true })
        .eq('is_published', false)
        .is('rejected_at', null),
      supabase
        .from('business_reviews')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending'),
      supabase.from('reports').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase
        .from('business_subscriptions')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending'),
    ])
    const message = 'تعذر تحميل مهام المراجعة الإدارية. حاول إعادة تحميل الصفحة.'
    for (const result of [
      pendingBusinessesResult,
      flaggedReviewsResult,
      openReportsResult,
      pendingSubscriptionsResult,
    ]) {
      requireSuccessfulQuery(result, message)
    }

    return {
      pendingBusinesses: pendingBusinessesResult.count ?? 0,
      flaggedReviews: flaggedReviewsResult.count ?? 0,
      openReports: openReportsResult.count ?? 0,
      pendingSubscriptions: pendingSubscriptionsResult.count ?? 0,
    }
  },
  ['admin-badges'],
  { revalidate: 30, tags: ['admin-badges'] },
)

// ═══════════════════════════════════════════════════════════
// Admin — Daily Views (للـ chart)
// ═══════════════════════════════════════════════════════════

export type DailyView = {
  date: string // YYYY-MM-DD
  count: number
  uniques: number
}

export async function getDailyViews(days: number = 30): Promise<DailyView[]> {
  const supabase = await createClient()
  const safeDays = Math.max(1, Math.min(90, Math.trunc(days) || 30))
  const since = new Date(Date.now() - safeDays * 24 * 60 * 60 * 1000).toISOString()

  const result = await supabase
    .from('page_view_events')
    .select('occurred_at, visitor_id')
    .gte('occurred_at', since)
    .limit(50000)
  const data = requireSuccessfulQuery(
    result,
    'تعذر تحميل الزيارات اليومية. حاول إعادة تحميل الصفحة.',
  )

  const byDay = new Map<string, { count: number; visitors: Set<string> }>()
  for (const row of data ?? []) {
    const day = row.occurred_at.slice(0, 10)
    let entry = byDay.get(day)
    if (!entry) {
      entry = { count: 0, visitors: new Set() }
      byDay.set(day, entry)
    }
    entry.count += 1
    entry.visitors.add(row.visitor_id)
  }

  const resultRows: DailyView[] = []
  const today = new Date()
  for (let i = safeDays - 1; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 24 * 60 * 60 * 1000)
    const key = d.toISOString().slice(0, 10)
    const entry = byDay.get(key)
    resultRows.push({
      date: key,
      count: entry?.count ?? 0,
      uniques: entry?.visitors.size ?? 0,
    })
  }
  return resultRows
}

// ═══════════════════════════════════════════════════════════
// Admin — Period Delta (مقارنة بالفترة السابقة)
// ═══════════════════════════════════════════════════════════

export type PeriodDelta = {
  viewsCurrent: number
  viewsPrev: number
  uniquesCurrent: number
  uniquesPrev: number
  deltaPct: number
  uniquesDeltaPct: number
}

export async function getPeriodDelta(days: number = 7): Promise<PeriodDelta> {
  const supabase = await createClient()
  const safeDays = Math.max(1, Math.min(90, Math.trunc(days) || 7))
  const now = Date.now()
  const currentStart = new Date(now - safeDays * 24 * 60 * 60 * 1000).toISOString()
  const prevStart = new Date(now - 2 * safeDays * 24 * 60 * 60 * 1000).toISOString()

  const [viewsCurrentResult, viewsPrevResult, currentRawResult, prevRawResult] = await Promise.all([
    supabase
      .from('page_view_events')
      .select('*', { count: 'exact', head: true })
      .gte('occurred_at', currentStart),
    supabase
      .from('page_view_events')
      .select('*', { count: 'exact', head: true })
      .gte('occurred_at', prevStart)
      .lt('occurred_at', currentStart),
    supabase
      .from('page_view_events')
      .select('visitor_id')
      .gte('occurred_at', currentStart)
      .limit(20000),
    supabase
      .from('page_view_events')
      .select('visitor_id')
      .gte('occurred_at', prevStart)
      .lt('occurred_at', currentStart)
      .limit(20000),
  ])

  const message = 'تعذر تحميل مقارنة فترات التحليلات. حاول إعادة تحميل الصفحة.'
  const viewsCurrent = requireSuccessfulCountQuery(viewsCurrentResult, message)
  const viewsPrev = requireSuccessfulCountQuery(viewsPrevResult, message)
  const currentRaw = requireSuccessfulQuery(currentRawResult, message) ?? []
  const prevRaw = requireSuccessfulQuery(prevRawResult, message) ?? []

  const uniq = (rows: { visitor_id: string }[]) => new Set(rows.map((r) => r.visitor_id)).size
  const currentCount = viewsCurrent.count ?? 0
  const previousCount = viewsPrev.count ?? 0
  const currentUniques = uniq(currentRaw)
  const previousUniques = uniq(prevRaw)

  const deltaPct =
    previousCount === 0
      ? currentCount > 0
        ? 100
        : 0
      : Math.round(((currentCount - previousCount) / previousCount) * 100)
  const uniquesDeltaPct =
    previousUniques === 0
      ? currentUniques > 0
        ? 100
        : 0
      : Math.round(((currentUniques - previousUniques) / previousUniques) * 100)

  return {
    viewsCurrent: currentCount,
    viewsPrev: previousCount,
    uniquesCurrent: currentUniques,
    uniquesPrev: previousUniques,
    deltaPct,
    uniquesDeltaPct,
  }
}

// ═══════════════════════════════════════════════════════════
// Admin — Audit Stats
// ═══════════════════════════════════════════════════════════

export type AuditStats = {
  total: number
  today: number
  thisWeek: number
  uniqueActions: number
  uniqueActors: number
}

export async function getAuditStats(): Promise<AuditStats> {
  const supabase = await createClient()
  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString()
  const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString()

  const [totalResult, todayResult, thisWeekResult, uniqueResult] = await Promise.all([
    supabase.from('audit_logs').select('*', { count: 'exact', head: true }),
    supabase
      .from('audit_logs')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', todayStart),
    supabase
      .from('audit_logs')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', weekStart),
    supabase
      .from('audit_logs')
      .select('action, actor_user_id')
      .gte('created_at', weekStart)
      .limit(2000),
  ])

  const message = 'تعذر تحميل إحصائيات سجل التدقيق. حاول إعادة تحميل الصفحة.'
  const total = requireSuccessfulCountQuery(totalResult, message)
  const today = requireSuccessfulCountQuery(todayResult, message)
  const thisWeek = requireSuccessfulCountQuery(thisWeekResult, message)
  const uniqueData = requireSuccessfulQuery(uniqueResult, message) ?? []

  const actions = new Set<string>()
  const actors = new Set<string>()
  for (const row of uniqueData ?? []) {
    actions.add(row.action)
    if (row.actor_user_id) actors.add(row.actor_user_id)
  }

  return {
    total: total.count ?? 0,
    today: today.count ?? 0,
    thisWeek: thisWeek.count ?? 0,
    uniqueActions: actions.size,
    uniqueActors: actors.size,
  }
}
