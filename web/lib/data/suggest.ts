import { unstable_cache } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { getWhatsAppDestinationBusinessIds } from './contact-availability'
import { getInAppOrderAvailableBusinessIds } from './in-app-order-availability'
import { toInAppOrderCandidate } from './in-app-order-availability-core'
import { isWhatsAppChannelAvailable } from './contact-availability-utils'
import { isPromotionActive } from './promotion-status'
import type { Business, BusinessType, PublicBusiness } from './businesses'
import { toPublicBusiness } from './public-business'
import { isQaFixtureBusinessSlug } from './published-business-pool'

// ═══════════════════════════════════════════════════════════
// EAH — Suggested Businesses (Recommendation)
//   • للمسجل: بناءً على المفضلات + المتابعات + الأنواع
//   • للزائر: الأعلى تقييماً في المنطقة
// ═══════════════════════════════════════════════════════════

type SuggestedResult = {
  businesses: PublicBusiness[]
  reason: 'personal' | 'trending' | 'new_user'
}

const MAX_RESULTS = 12
const AREA_DEFAULT = 'شبين القناطر'

const BUSINESS_COLUMNS = `
  id, slug, name, owner_profile_id, business_type, description, hook,
  area, city, address_text, map_url, cover_image_url,
  is_open, is_featured, is_new_project, is_opportunity, opportunity_until, opportunity_note,
  successful_orders,
  featured_order, featured_until, featured_pin,
  new_until, working_hours, accepts_whatsapp_orders, accepts_orders, accepts_online_orders,
  response_time_avg_seconds, response_rate,
  last_activity_at, created_at, updated_at,
  branches_count, offers_count, rating_avg, rating_count,
  business_locations(latitude, longitude, is_primary)
`

type RawLocation = { latitude: number; longitude: number; is_primary: boolean }

function pickPrimaryLocation(raw: unknown): { lat: number; lng: number } | null {
  if (!Array.isArray(raw) || raw.length === 0) return null
  const arr = raw as RawLocation[]
  const primary = arr.find((l) => l.is_primary) ?? arr[0]
  if (!primary) return null
  if (
    typeof primary.latitude !== 'number' ||
    typeof primary.longitude !== 'number' ||
    !Number.isFinite(primary.latitude) ||
    !Number.isFinite(primary.longitude)
  ) {
    return null
  }
  return { lat: primary.latitude, lng: primary.longitude }
}

function normalizeBusiness(raw: Record<string, unknown>): PublicBusiness {
  const loc = pickPrimaryLocation(raw.business_locations)
  const rest: Record<string, unknown> = { ...raw }
  delete rest.business_locations
  delete rest.owner_profile_id
  return toPublicBusiness({
    ...(rest as unknown as Business),
    location: loc,
    is_featured: isPromotionActive(raw.is_featured === true, raw.featured_until),
    is_new_project: isPromotionActive(raw.is_new_project === true, raw.new_until),
  })
}

async function normalizeBusinesses(data: unknown[] | null): Promise<PublicBusiness[]> {
  if (!data || data.length === 0) return []
  const rows = data.map((row) => row as Record<string, unknown>)
    .filter((row) => !isQaFixtureBusinessSlug(row.slug))
  let configuredWhatsAppIds = new Set<string>()

  let configuredInAppOrderIds = new Set<string>()

  try {
    const service = createServiceClient()
    const ids = rows.map((row) => String(row.id ?? ''))
    const [whatsappIds, inAppOrderIds] = await Promise.all([
      getWhatsAppDestinationBusinessIds(service, ids),
      getInAppOrderAvailableBusinessIds(
        service,
        rows.map((row) =>
          toInAppOrderCandidate({
            id: row.id,
            accepts_online_orders: row.accepts_online_orders,
            owner_profile_id: row.owner_profile_id,
          }),
        ),
      ),
    ])
    configuredWhatsAppIds = whatsappIds
    configuredInAppOrderIds = inAppOrderIds
  } catch (error) {
    console.error('[suggest] availability lookup failed:', error)
  }

  return rows.map((row) =>
    normalizeBusiness({
      ...row,
      accepts_orders: configuredInAppOrderIds.has(String(row.id ?? '')),
      accepts_online_orders: Boolean(row.accepts_online_orders),
      accepts_whatsapp_orders: isWhatsAppChannelAvailable(
        row.accepts_whatsapp_orders,
        row.id,
        configuredWhatsAppIds,
      ),
    }),
  )
}

// ─── Top-rated fallback ───

const getTopRated = unstable_cache(
  async (limit = MAX_RESULTS): Promise<PublicBusiness[]> => {
    const supabase = createServiceClient()
    const { data, error } = await supabase
      .from('businesses')
      .select(BUSINESS_COLUMNS)
      .eq('is_published', true)
      .not('slug', 'ilike', 'demo-%')
      .not('slug', 'ilike', 'qa-test-%')
      .not('slug', 'ilike', 'eah-qa-test-%')
      .order('rating_count', { ascending: false })
      .order('rating_avg', { ascending: false })
      .order('successful_orders', { ascending: false })
      .order('is_verified', { ascending: false })
      .order('rating_avg', { ascending: false })
      .limit(limit)

    if (error) return []
    return await normalizeBusinesses(data)
  },
  ['suggest-top-rated-v3'],
  { revalidate: 60, tags: ['businesses'] },
)

// ─── Building suggestions from user's profile ───

async function getUserBusinessTypes(userId: string): Promise<{
  types: BusinessType[]
  seenIds: Set<string>
  hasHistory: boolean
}> {
  const supabase = await createClient()

  const [favIds, followIds] = await Promise.all([
    supabase.from('favorites').select('business_id').eq('user_id', userId).limit(50),
    supabase.from('business_follows').select('business_id').eq('user_id', userId).limit(50),
  ])

  const seenIds = new Set<string>()
  for (const row of favIds.data ?? []) {
    seenIds.add((row as { business_id: string }).business_id)
  }
  for (const row of followIds.data ?? []) {
    seenIds.add((row as { business_id: string }).business_id)
  }

  const businessIds = [...seenIds]
  if (businessIds.length === 0) return { types: [], seenIds, hasHistory: false }

  // Resolve related activity types only on the server; the browser role must
  // not need direct SELECT access to businesses or owner_profile_id.
  const privileged = createServiceClient()
  const { data, error } = await privileged
    .from('businesses')
    .select('id, business_type, slug')
    .in('id', businessIds)
    .eq('is_published', true)
    .not('slug', 'ilike', 'demo-%')
    .not('slug', 'ilike', 'qa-test-%')
    .not('slug', 'ilike', 'eah-qa-test-%')

  if (error) {
    console.error('[suggest] business type lookup failed:', error.message)
    return { types: [], seenIds, hasHistory: false }
  }

  const types = (data ?? [])
    .map((row) => row.business_type as BusinessType)
    .filter(Boolean)

  return { types, seenIds, hasHistory: types.length > 0 }
}

function rankTypes(types: BusinessType[]): BusinessType[] {
  const counts = new Map<BusinessType, number>()
  for (const t of types) counts.set(t, (counts.get(t) ?? 0) + 1)
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([t]) => t)
}

// ─── Main fetcher ───

export async function getSuggestedBusinesses(userId: string | null): Promise<SuggestedResult> {
  // Guest — الأعلى تقييماً
  if (!userId) {
    const top = await getTopRated(MAX_RESULTS)
    return { businesses: top, reason: 'new_user' }
  }

  const { types, seenIds, hasHistory } = await getUserBusinessTypes(userId)

  // مسجل بس مفيش تاريخ — الأعلى في المنطقة
  if (!hasHistory) {
    const supabase = createServiceClient()
    const { data } = await supabase
      .from('businesses')
      .select(BUSINESS_COLUMNS)
      .eq('is_published', true)
      .not('slug', 'ilike', 'demo-%')
      .not('slug', 'ilike', 'qa-test-%')
      .not('slug', 'ilike', 'eah-qa-test-%')
      .eq('area', AREA_DEFAULT)
      .order('rating_count', { ascending: false })
      .order('rating_avg', { ascending: false })
      .order('successful_orders', { ascending: false })
      .order('is_verified', { ascending: false })
      .limit(MAX_RESULTS)

    const businesses = await normalizeBusinesses(data)
    if (businesses.length >= 6) {
      return { businesses, reason: 'new_user' }
    }

    // Fallback للأعلى تقييماً
    const top = await getTopRated(MAX_RESULTS)
    return { businesses: top, reason: 'new_user' }
  }

  // مسجل وعنده تاريخ — بناءً على الأنواع
  const rankedTypes = rankTypes(types).slice(0, 3) // أفضل 3 أنواع

  const supabase = createServiceClient()
  const { data, error } = await supabase
    .from('businesses')
    .select(BUSINESS_COLUMNS)
    .eq('is_published', true)
    .not('slug', 'ilike', 'demo-%')
    .not('slug', 'ilike', 'qa-test-%')
      .not('slug', 'ilike', 'eah-qa-test-%')
    .in('business_type', rankedTypes)
    .order('rating_count', { ascending: false })
    .order('rating_avg', { ascending: false })
    .order('successful_orders', { ascending: false })
    .order('is_verified', { ascending: false })
    .limit(MAX_RESULTS + 10) // هامش للاستبعاد

  if (error) {
    const top = await getTopRated(MAX_RESULTS)
    return { businesses: top, reason: 'trending' }
  }

  const candidates = await normalizeBusinesses(data)
  const filtered = candidates.filter((b) => !seenIds.has(b.id)).slice(0, MAX_RESULTS)

  // لو أقل من 6 → نكمل من الأعلى تقييماً
  if (filtered.length < 6) {
    const top = await getTopRated(MAX_RESULTS)
    const merged = [...filtered]
    const ids = new Set(merged.map((b) => b.id))
    for (const b of top) {
      if (!ids.has(b.id) && !seenIds.has(b.id)) {
        merged.push(b)
        ids.add(b.id)
      }
      if (merged.length >= MAX_RESULTS) break
    }
    return { businesses: merged, reason: 'personal' }
  }

  return { businesses: filtered, reason: 'personal' }
}
