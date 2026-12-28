import 'server-only'
import { cache } from 'react'
import type { FullProfile } from './account'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { normalizeAppRole, settledCount, settledData, type AppRole } from './session-core'
import { isExpectedMissingAuthSessionError } from './session-auth-core'
export type { AppRole } from './session-core'

// ═══════════════════════════════════════════════════════════
// EAH — User Session Fetcher (Combined Query)
// ═══════════════════════════════════════════════════════════
// يقلل 4 queries → 1 query + React.cache
// ═══════════════════════════════════════════════════════════

export type DisplayNameMode = 'real' | 'alias' | 'both' | 'anonymous'

export type UserSession = {
  userId: string
  email: string | null
  displayName: string
  phone: string | null
  avatarUrl: string | null
  role: AppRole
  hasBusiness: boolean
  hasActiveAds: boolean
  notifCount: number
  phoneVerified: boolean
  isVerified: boolean
  isPaidMember: boolean
  emailVerified: boolean
  trustScore: number
  trustTier: string
  // الأثر
  streakDays: number
  legendPoints: number
  // Premium
  isPremium: boolean
  premiumUntil: string | null
  // الخصوصية
  displayNameMode: DisplayNameMode
  alias: string | null
  hideAvatar: boolean
  hideFavorites: boolean
  hideFollowing: boolean
}

// ─── اسم العرض حسب الوضع ───
function logSessionReadFailure<T extends { error: { message: string } | null }>(
  label: string,
  result: PromiseSettledResult<T>,
): void {
  if (result.status === 'rejected') {
    const message = result.reason instanceof Error ? result.reason.message : 'unknown error'
    console.error(`[session] ${label} read rejected:`, message)
    return
  }

  if (result.value.error) {
    console.error(`[session] ${label} read failed:`, result.value.error.message)
  }
}

// ─── اسم العرض حسب الوضع ───
export const getUserSession = cache(async (): Promise<UserSession | null> => {
  let supabase: Awaited<ReturnType<typeof createClient>>
  try {
    supabase = await createClient()
  } catch (error) {
    console.error(
      '[session] Supabase client unavailable:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return null
  }

  let authResult: Awaited<ReturnType<typeof supabase.auth.getUser>>
  try {
    authResult = await supabase.auth.getUser()
  } catch (error) {
    console.error(
      '[session] authentication lookup rejected:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return null
  }

  if (authResult.error) {
    if (!isExpectedMissingAuthSessionError(authResult.error)) {
      console.error('[session] authentication lookup failed:', authResult.error.message)
    }
    return null
  }

  const user = authResult.data.user
  if (!user || user.is_anonymous) return null

  const now = new Date()
  const [
    profileResult,
    roleResult,
    notificationsResult,
    adsResult,
    subscriptionsResult,
    businessResult,
  ] = await Promise.allSettled([
    // RPC يضمن الوصول لبيانات المستخدم عبر SECURITY DEFINER.
    // بقية قراءات اللوحة اختيارية ولا ينبغي أن تكسر جلسة صحيحة.
    supabase.rpc('get_my_profile').maybeSingle(),
    supabase.from('user_roles').select('role').eq('user_id', user.id).maybeSingle(),
    supabase
      .from('notifications')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .is('read_at', null)
      .not('notification_type', 'in', '("system","admin","announcement")'),
    (async () => {
      // Ads are server-only in the live database: browser roles have no table
      // grants. The current user was authenticated above; scope this privileged
      // read strictly to that user's own ads.
      const service = createServiceClient()
      return service
        .from('ads')
        .select('id, starts_at, ends_at, slot:ad_slots(base_price_egp)')
        .eq('owner_profile_id', user.id)
        .eq('status', 'active')
        .limit(20)
    })(),
    supabase
      .from('business_subscriptions')
      .select(
        'id, is_trial, starts_at, expires_at, plan:subscription_plans(price_egp), business:businesses!inner(owner_profile_id)',
      )
      .eq('status', 'active')
      .eq('is_trial', false)
      .eq('business.owner_profile_id', user.id)
      .limit(20),
    supabase.from('businesses').select('id').eq('owner_profile_id', user.id).limit(1).maybeSingle(),
  ])

  logSessionReadFailure('profile', profileResult)
  logSessionReadFailure('role', roleResult)
  logSessionReadFailure('notifications', notificationsResult)
  logSessionReadFailure('ads', adsResult)
  logSessionReadFailure('subscriptions', subscriptionsResult)
  logSessionReadFailure('owned business', businessResult)

  const rawProfile = settledData(profileResult)
  const roleRow = settledData(roleResult)
  const count = settledCount(notificationsResult)
  const activeAds = settledData(adsResult) ?? []
  const activeSubscriptions = settledData(subscriptionsResult) ?? []
  const ownedBusiness = settledData(businessResult)

  const profile = rawProfile as FullProfile | null

  const isWithinActiveDates = (startsAt: string | null, endsAt: string | null) => {
    const nowMs = now.getTime()
    const startMs = startsAt ? new Date(startsAt).getTime() : Number.NEGATIVE_INFINITY
    const endMs = endsAt ? new Date(endsAt).getTime() : Number.POSITIVE_INFINITY
    return Number.isFinite(startMs) || startsAt === null ? startMs <= nowMs && endMs > nowMs : false
  }

  const ads = (activeAds ?? []) as unknown as Array<{
    starts_at: string | null
    ends_at: string | null
    slot: { base_price_egp?: string | number | null } | null
  }>
  const subscriptions = (activeSubscriptions ?? []) as unknown as Array<{
    starts_at: string | null
    expires_at: string | null
    plan: { price_egp?: string | number | null } | null
  }>
  const hasPaidAdPackage = ads.some(
    (ad) =>
      isWithinActiveDates(ad.starts_at, ad.ends_at) && Number(ad.slot?.base_price_egp ?? 0) > 0,
  )
  const hasPaidBusinessSubscription = subscriptions.some(
    (subscription) =>
      isWithinActiveDates(subscription.starts_at, subscription.expires_at) &&
      Number(subscription.plan?.price_egp ?? 0) > 0,
  )

  const role: AppRole = normalizeAppRole(roleRow?.role)
  const premiumUntil = profile?.premium_until ?? null
  const isPremium =
    !!profile?.is_premium &&
    (!premiumUntil ||
      (Number.isFinite(new Date(premiumUntil).getTime()) &&
        new Date(premiumUntil).getTime() > now.getTime()))
  const isVerified = !!profile?.verified_at
  const isPaidMember =
    role !== 'super_admin' && (isPremium || hasPaidAdPackage || hasPaidBusinessSubscription)

  return {
    userId: user.id,
    email: user.email ?? null,
    displayName: profile?.display_name ?? 'مستخدم EAH',
    avatarUrl: profile?.avatar_url ?? null,
    role,
    hasBusiness: !!ownedBusiness,
    hasActiveAds: ads.some((a) => isWithinActiveDates(a.starts_at, a.ends_at)),
    notifCount: count ?? 0,
    phone: (profile?.phone as string | null) ?? null,
    phoneVerified: !!profile?.phone_verified_at,
    isVerified,
    isPaidMember,
    emailVerified: !!user.email_confirmed_at,
    trustScore: profile?.trust_score ?? 50,
    trustTier: profile?.trust_tier ?? 'fel',
    streakDays: profile?.streak_days ?? 0,
    legendPoints: profile?.legend_points ?? 0,
    isPremium,
    premiumUntil,
    displayNameMode: (profile?.display_name_mode as DisplayNameMode) ?? 'real',
    alias: profile?.alias ?? null,
    hideAvatar: profile?.hide_avatar ?? false,
    hideFavorites: profile?.hide_favorites ?? false,
    hideFollowing: profile?.hide_following ?? false,
  }
})
