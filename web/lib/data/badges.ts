import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { requireSuccessfulQuery } from './query-result'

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
  const authClient = await createClient()
  const {
    data: { user },
  } = await authClient.auth.getUser()
  if (!user || user.is_anonymous) return []

  if (user.id !== userId) {
    const { data: roleRow } = await authClient
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .maybeSingle()
    if (roleRow?.role !== 'super_admin') return []
  }

  const supabase = createServiceClient()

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
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user || user.is_anonymous || user.id !== userId) return

  await Promise.all([
    supabase.rpc('check_streak_badges', { p_user_id: userId }),
    supabase.rpc('check_reviewer_badges', { p_user_id: userId }),
    supabase.rpc('check_social_badges', { p_user_id: userId }),
  ])
}
