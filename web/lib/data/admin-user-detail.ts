import { createClient } from '@/lib/supabase/server'
import { createAdminServiceClient } from '@/lib/auth/admin-service'
import { requireSuccessfulQuery } from './query-result'
import { buildViolationStats, type ViolationStats } from './violation-stats'
import { buildStandingEventsResult, type StandingEventsResult } from './standing-events'
import { averageReviewScore } from '@/lib/review-dimensions'

export type { ViolationStats } from './violation-stats'
export type { StandingEvent, StandingEventsResult } from './standing-events'

export type UserDetail = {
  profile: {
    id: string
    display_name: string
    avatar_url: string | null
    phone: string | null
    phone_verified_at: string | null
    trust_score: number
    trust_tier: string | null
    created_at: string
    banned_until: string | null
    ban_reason: string | null
    is_premium: boolean
    premium_until: string | null
    verified_at: string | null
    bio: string | null
    standing: string | null
    standing_reason: string | null
    standing_expires_at: string | null
  }
  role: string
  auditLogs: { id: string; action: string; created_at: string; entity_type: string | null }[]
  businesses: {
    id: string
    name: string
    slug: string
    is_published: boolean
    created_at: string
  }[]
  reviews: {
    id: string
    rating: number
    comment: string | null
    status: string
    created_at: string
    business_name: string | null
    business_slug: string | null
  }[]
}

export async function getAdminUserDetail(userId: string): Promise<UserDetail | null> {
  const supabase = await createClient()
  const adminProfiles = await createAdminServiceClient()

  const profileResult = await adminProfiles
    .from('profiles')
    .select(
      'id, display_name, avatar_url, phone, phone_verified_at, trust_score, trust_tier, created_at, banned_until, ban_reason, is_premium, premium_until, verified_at, bio, standing, standing_reason, standing_expires_at',
    )
    .eq('id', userId)
    .maybeSingle()

  const profile = requireSuccessfulQuery(
    profileResult,
    'تعذر تحميل بيانات المستخدم. حاول مرة أخرى.',
  )
  if (!profile) return null

  const [rolesRes, auditRes, bizRes, reviewsRes] = await Promise.all([
    supabase.from('user_roles').select('role').eq('user_id', userId).maybeSingle(),
    supabase
      .from('audit_logs')
      .select('id, action, created_at, entity_type')
      .eq('actor_user_id', userId)
      .order('created_at', { ascending: false })
      .limit(30),
    supabase
      .from('businesses')
      .select('id, name, slug, is_published, created_at')
      .eq('owner_profile_id', userId)
      .order('created_at', { ascending: false })
      .limit(20),
    adminProfiles
      .from('business_reviews')
      .select('id, user_id, dimensions, comment, status, created_at, business:businesses(name, slug)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(10),
  ])

  const roleData = requireSuccessfulQuery(
    rolesRes,
    'تعذر تحميل دور المستخدم. حاول مرة أخرى.',
  )
  const auditLogs = requireSuccessfulQuery(
    auditRes,
    'تعذر تحميل سجل النشاطات. حاول مرة أخرى.',
  )
  const businesses = requireSuccessfulQuery(
    bizRes,
    'تعذر تحميل الأنشطة المرتبطة. حاول مرة أخرى.',
  )
  const reviewData = requireSuccessfulQuery(
    reviewsRes,
    'تعذر تحميل تقييمات المستخدم. حاول مرة أخرى.',
  )

  type JoinedBusiness =
    | { name: string | null; slug: string | null }
    | { name: string | null; slug: string | null }[]
    | null

  type AdminReviewRow = {
    id: string
    dimensions: Record<string, unknown> | null
    comment: string | null
    status: string
    created_at: string
    business: JoinedBusiness
  }

  const reviewRows = (reviewData ?? []) as unknown as AdminReviewRow[]
  const reviews = reviewRows.map(({ business, dimensions, ...review }) => {
    const relatedBusiness = Array.isArray(business) ? business[0] : business
    const dimensionScores = Object.values(dimensions ?? {}).filter(
      (value): value is number => typeof value === 'number' && value > 0 && value <= 5,
    )
    const rating =
      dimensionScores.length > 0
        ? Math.round(dimensionScores.reduce((total, value) => total + value, 0) / dimensionScores.length)
        : 0
    return {
      ...review,
      rating,
      business_name: relatedBusiness?.name ?? null,
      business_slug: relatedBusiness?.slug ?? null,
    }
  })

  return {
    profile: {
      id: profile.id,
      display_name: profile.display_name ?? 'مستخدم',
      avatar_url: profile.avatar_url ?? null,
      phone: profile.phone ?? null,
      phone_verified_at: profile.phone_verified_at ?? null,
      trust_score: typeof profile.trust_score === 'number' ? profile.trust_score : 50,
      trust_tier: profile.trust_tier ?? null,
      created_at: profile.created_at,
      banned_until: profile.banned_until ?? null,
      ban_reason: profile.ban_reason ?? null,
      is_premium: profile.is_premium ?? false,
      premium_until: profile.premium_until ?? null,
      verified_at: profile.verified_at ?? null,
      bio: profile.bio ?? null,
      standing: profile.standing ?? null,
      standing_reason: profile.standing_reason ?? null,
      standing_expires_at: profile.standing_expires_at ?? null,
    },
    role: roleData?.role ?? 'customer',
    auditLogs: auditLogs ?? [],
    businesses: businesses ?? [],
    reviews,
  }
}

export async function getStandingEvents(userId: string): Promise<StandingEventsResult> {
  try {
    // Standing history is an admin-only projection. Do not query it with an
    // ordinary authenticated client because the table intentionally has no
    // browser-facing SELECT policy or grant.
    const supabase = await createAdminServiceClient()
    const { data, error } = await supabase
      .from('standing_events')
      .select(`
        id, action, previous_standing, new_standing, reason, expires_at, created_at,
        admin:admin_id(display_name)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('[admin-user-detail] standing history read failed:', error.message)
    }
    return buildStandingEventsResult(data, error !== null)
  } catch (error) {
    console.error(
      '[admin-user-detail] standing history access rejected:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return buildStandingEventsResult(null, true)
  }
}

export async function getViolationStats(userId: string): Promise<ViolationStats> {
  const supabase = await createClient()
  const since = new Date()
  since.setDate(since.getDate() - 30)

  const { data, error } = await supabase
    .from('trust_events')
    .select('event_type')
    .eq('entity_id', userId)
    .in('event_type', ['review_rejected', 'report_valid'])
    .gte('created_at', since.toISOString())

  return buildViolationStats(data, error !== null)
}
