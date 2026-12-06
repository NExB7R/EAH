import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { requireSuccessfulQuery } from './query-result'
import { canReadBadgeTarget } from './badge-access'

// ═══════════════════════════════════════════════════════════
// EAH — Badges Data
// ═══════════════════════════════════════════════════════════

export type BadgeCatalogItem = {
  key: string
  label: string
  description: string
  icon: string
  category: string
  display_order: number
  earned: boolean
  earned_at: string | null
}

// ─── كل الكتالوج + حالة الإنجاز ───
export async function getBadgeCatalogWithStatus(userId: string): Promise<BadgeCatalogItem[]> {
  // The catalog table is intentionally server-read; never let a caller use
  // the service role to inspect another customer's earned badges.
  let authClient: Awaited<ReturnType<typeof createClient>>
  try {
    authClient = await createClient()
  } catch (error) {
    console.error(
      '[badges] authentication client unavailable:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return []
  }

  let authResult: Awaited<ReturnType<typeof authClient.auth.getUser>>
  try {
    authResult = await authClient.auth.getUser()
  } catch (error) {
    console.error(
      '[badges] authentication lookup rejected:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return []
  }

  if (authResult.error) {
    console.error('[badges] authentication lookup failed:', authResult.error.message)
    return []
  }

  const user = authResult.data.user
  if (!user || user.is_anonymous) return []

  let role: unknown = null
  let roleReadFailed = false
  if (user.id !== userId) {
    try {
      const { data: roleRow, error: roleError } = await authClient
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .maybeSingle()

      roleReadFailed = !!roleError
      if (roleError) {
        console.error('[badges] role lookup failed:', roleError.message)
      } else {
        role = roleRow?.role ?? null
      }
    } catch (error) {
      roleReadFailed = true
      console.error(
        '[badges] role lookup rejected:',
        error instanceof Error ? error.message : 'unknown error',
      )
    }
  }

  if (!canReadBadgeTarget(user.id, userId, role, roleReadFailed)) return []

  let supabase: ReturnType<typeof createServiceClient>
  try {
    supabase = createServiceClient()
  } catch (error) {
    console.error(
      '[badges] privileged data client unavailable:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return []
  }

  const [catalogResult, earnedResult] = await Promise.all([
    supabase
      .from('badge_catalog')
      .select('key, label, description, icon, category, display_order')
      .order('display_order', { ascending: true }),
    supabase
      .from('trust_badges')
      .select('badge_key, earned_at')
      .eq('entity_type', 'user')
      .eq('entity_id', userId),
  ])
  const catalog =
    requireSuccessfulQuery(
      catalogResult,
      'تعذر تحميل قائمة الشارات. حاول إعادة تحميل الصفحة.',
    ) ?? []
  const earned =
    requireSuccessfulQuery(
      earnedResult,
      'تعذر تحميل شارات حسابك. حاول إعادة تحميل الصفحة.',
    ) ?? []

  const earnedMap = new Map<string, string>()
  for (const e of earned) {
    earnedMap.set(e.badge_key, e.earned_at)
  }

  return catalog.map((c) => ({
    key: c.key,
    label: c.label,
    description: c.description,
    icon: c.icon,
    category: c.category,
    display_order: c.display_order,
    earned: earnedMap.has(c.key),
    earned_at: earnedMap.get(c.key) ?? null,
  }))
}

// ─── Helper: ربط الشارات بأحداث معينة ───
export async function runBadgeChecks(userId: string): Promise<void> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user || user.is_anonymous || user.id !== userId) return

    const results = await Promise.allSettled([
      supabase.rpc('check_streak_badges', { p_user_id: user.id }),
      supabase.rpc('check_reviewer_badges', { p_user_id: user.id }),
      supabase.rpc('check_social_badges', { p_user_id: user.id }),
    ])

    for (const result of results) {
      if (result.status === 'rejected') {
        console.error(
          '[badges] badge check rejected:',
          result.reason instanceof Error ? result.reason.message : 'unknown error',
        )
      } else if (result.value.error) {
        console.error('[badges] badge check failed:', result.value.error.message)
      }
    }
  } catch (error) {
    console.error(
      '[badges] badge checks unavailable:',
      error instanceof Error ? error.message : 'unknown error',
    )
  }
}
