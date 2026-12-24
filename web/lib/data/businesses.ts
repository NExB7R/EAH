import { unstable_cache } from 'next/cache'
import { normalizeApprovedCustomBusinessTypes } from '../business-type-label'
import { createServiceClient } from '@/lib/supabase/service'
import { sortByTrend } from '@/lib/ranking'
import { getBusinessReputationScore } from '@/lib/reputation'
import { isBusinessOpen, isOpenNow } from '@/lib/utils/working-hours'
import { canAcceptInAppOrders } from './order-availability'
import { getWhatsAppDestinationBusinessIds } from './contact-availability'
import { getInAppOrderAvailableBusinessIds } from './in-app-order-availability'
import { toInAppOrderCandidate } from './in-app-order-availability-core'
import { isWhatsAppChannelAvailable } from './contact-availability-utils'
import { isPromotionActive } from './promotion-status'
import { buildActiveOfferScheduleFilter } from './offer-schedule'
import {
  getPublishedBusinessLimit,
  isQaFixtureBusinessRelation,
  onlyPublicBusinessRows,
  shouldIncludeQaFixturesInLocalDemo,
  QA_DISCOVERY_CACHE_VARIANT,
} from './published-business-pool'
import { disableQaPreviewBusinessActions } from './qa-preview-safety'
import { toPublicBusiness } from './public-business'

// ═══════════════════════════════════════════════════════════
// EAH — Data Fetching Layer
// ═══════════════════════════════════════════════════════════

export type BusinessType = 'restaurant' | 'pharmacy' | 'delivery_office' | 'misc'
export type BusinessTypeStatus = 'pending' | 'approved' | 'rejected' | null

export type WorkingDay = {
  open: string
  close: string
}

export type WorkingHours = Record<string, WorkingDay>

export type Business = {
  id: string
  slug: string
  name: string
  owner_profile_id?: string | null
  business_type: BusinessType
  custom_business_type?: string | null
  business_type_status?: BusinessTypeStatus
  subcategory: string | null
  description: string | null
  hook: string | null
  area: string | null
  city: string | null
  address_text: string | null
  map_url: string | null
  cover_image_url: string | null
  logo_url: string | null
  is_open: boolean
  is_featured: boolean
  is_verified: boolean
  verified_at: string | null
  is_new_project: boolean
  is_opportunity: boolean
  opportunity_until: string | null
  opportunity_note: string | null
  trust_score?: number
  trust_tier?: string
  velocity_score: number
  engagement_score: number
  diversity_score: number
  successful_orders: number
  featured_order: number
  featured_until: string | null
  featured_pin: boolean
  new_until: string | null
  working_hours: WorkingHours | null
  open_now_override?: boolean | null
  accepts_whatsapp_orders: boolean
  accepts_orders: boolean
  accepts_online_orders?: boolean
  /** Legacy alias; public availability comes from accepts_orders. */
  orders_enabled: boolean
  response_time_avg_seconds: number | null
  response_rate: number | null
  last_activity_at: string | null
  branches_count: number
  offers_count: number
  rating_avg: number
  rating_count: number
  location: { lat: number; lng: number } | null
  created_at: string
  updated_at: string
}

export type PublicBusiness = Omit<
  Business,
  | 'owner_profile_id'
  | 'successful_orders'
  | 'verified_at'
  | 'trust_score'
  | 'trust_tier'
  | 'velocity_score'
  | 'engagement_score'
  | 'diversity_score'
  | 'featured_order'
  | 'featured_until'
  | 'featured_pin'
  | 'new_until'
  | 'open_now_override'
  | 'accepts_online_orders'
  | 'response_time_avg_seconds'
  | 'response_rate'
  | 'last_activity_at'
>

// ═══════════════════════════════════════════════════════════
// Helpers
// ═══════════════════════════════════════════════════════════

export { getBusinessTypeLabel } from '../business-type-label'

export { isBusinessOpen, isOpenNow }

// ═══════════════════════════════════════════════════════════
// Select columns (نفس الترتيب في كل query)
// ═══════════════════════════════════════════════════════════

const BUSINESS_COLUMNS = `
  id, slug, name, is_published, owner_profile_id, business_type, custom_business_type, business_type_status, subcategory, description, hook,
  area, city, address_text, map_url, cover_image_url, logo_url,
  is_open, is_featured, is_verified, verified_at, is_new_project, is_opportunity, opportunity_until, opportunity_note,
  velocity_score, engagement_score, diversity_score, successful_orders,
  featured_order, featured_until, featured_pin,
  new_until, working_hours, open_now_override, accepts_whatsapp_orders, accepts_orders, accepts_online_orders,
  response_time_avg_seconds, response_rate,
  last_activity_at, created_at, updated_at,
  branches_count, offers_count, rating_avg, rating_count,
  business_locations(latitude, longitude, is_primary)
`

// ─── Normalize: extract primary location from join ───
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

function normalizeBusiness(raw: Record<string, unknown>): Business {
  const loc = pickPrimaryLocation(raw.business_locations)
  const rest: Record<string, unknown> = { ...raw }
  delete rest.business_locations
  // Publication state is checked before normalization and is not part of the public card payload.
  delete rest.is_published
  // Owner IDs are only used on the server to derive order availability; never serialize them.
  delete rest.owner_profile_id
  const acceptsOrders = canAcceptInAppOrders(raw.accepts_orders, raw.owner_profile_id)
  const isOpen = isBusinessOpen({
    working_hours: (raw.working_hours as WorkingHours | null) ?? null,
    open_now_override: typeof raw.open_now_override === 'boolean' ? raw.open_now_override : null,
    is_open: typeof raw.is_open === 'boolean' ? raw.is_open : null,
  })
  return {
    ...(rest as unknown as Business),
    location: loc,
    is_open: isOpen,
    is_featured: isPromotionActive(raw.is_featured === true, raw.featured_until),
    is_new_project: isPromotionActive(raw.is_new_project === true, raw.new_until),
    accepts_orders: acceptsOrders,
    orders_enabled: acceptsOrders,
  }
}

async function normalizeBusinesses(
  data: unknown[] | null,
  supabase: ReturnType<typeof createServiceClient>,
  options: { includeInternalSignals: true },
): Promise<Business[]>
async function normalizeBusinesses(
  data: unknown[] | null,
  supabase: ReturnType<typeof createServiceClient>,
  options?: { includeInternalSignals?: false },
): Promise<PublicBusiness[]>
async function normalizeBusinesses(
  data: unknown[] | null,
  supabase: ReturnType<typeof createServiceClient>,
  options?: { includeInternalSignals?: boolean },
): Promise<Business[] | PublicBusiness[]> {
  if (!data || data.length === 0) return []

  const rows = data.map((row) => row as Record<string, unknown>)
  const ids = rows.map((row) => String(row.id ?? ''))
  const [configuredWhatsAppIds, configuredInAppOrderIds] = await Promise.all([
    getWhatsAppDestinationBusinessIds(supabase, ids),
    getInAppOrderAvailableBusinessIds(
      supabase,
      rows.map((row) =>
        toInAppOrderCandidate({
          id: row.id,
          accepts_online_orders: row.accepts_online_orders,
          owner_profile_id: row.owner_profile_id,
        }),
      ),
    ),
  ])

  const normalized = rows.map((row) =>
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
  return options?.includeInternalSignals ? normalized : normalized.map(toPublicBusiness)
}

// ═══════════════════════════════════════════════════════════
// 1. كل الأنشطة المنشورة (للـ Home)
// ═══════════════════════════════════════════════════════════

const DEFAULT_PUBLISHED_BUSINESSES = 100

export const getPublishedBusinesses = unstable_cache(
  async (
    requestedLimit = DEFAULT_PUBLISHED_BUSINESSES,
    approvedCustomType?: string,
  ): Promise<PublicBusiness[]> => {
    const limit = getPublishedBusinessLimit(requestedLimit)
    const supabase = createServiceClient()
    let query = supabase
      .from('businesses')
      .select(BUSINESS_COLUMNS)
      .eq('is_published', true)
    if (!shouldIncludeQaFixturesInLocalDemo()) {
      query = query
        .not('slug', 'ilike', 'demo-%')
        .not('slug', 'ilike', 'qa-test-%')
        .not('slug', 'ilike', 'eah-qa-test-%')
    }
    if (approvedCustomType !== undefined) {
      const cleanType = approvedCustomType.trim()
      if (!cleanType || cleanType.length > 80) return []
      query = query
        .eq('business_type', 'misc')
        .eq('business_type_status', 'approved')
        .eq('custom_business_type', approvedCustomType)
    }
    const { data, error } = await query
      .order('rating_count', { ascending: false })
      .order('rating_avg', { ascending: false })
      .order('successful_orders', { ascending: false })
      .order('is_verified', { ascending: false })
      .order('id', { ascending: true })
      .limit(limit)

    if (error) {
      console.error('[data] getPublishedBusinesses error:', error.message)
      return []
    }
    const publishedRows = onlyPublicBusinessRows(data)
    const normalized = await normalizeBusinesses(publishedRows, supabase)
    return normalized.sort((a, b) => getBusinessReputationScore(b) - getBusinessReputationScore(a))
  },
  ['businesses-published-v7', QA_DISCOVERY_CACHE_VARIANT],
  { revalidate: 60, tags: ['businesses'] },
)

/** Public activities for one allowlisted locality; never includes drafts or QA fixtures. */
export const getPublishedBusinessesByArea = unstable_cache(
  async (area: string, requestedLimit = 200): Promise<PublicBusiness[]> => {
    const cleanArea = area.trim()
    if (!cleanArea || cleanArea.length > 120) return []

    const supabase = createServiceClient()
    let query = supabase
      .from('businesses')
      .select(BUSINESS_COLUMNS)
      .eq('is_published', true)
      .eq('area', cleanArea)

    if (!shouldIncludeQaFixturesInLocalDemo()) {
      query = query
        .not('slug', 'ilike', 'demo-%')
        .not('slug', 'ilike', 'qa-test-%')
        .not('slug', 'ilike', 'eah-qa-test-%')
    }

    const { data, error } = await query
      .order('is_verified', { ascending: false })
      .order('rating_count', { ascending: false })
      .order('rating_avg', { ascending: false })
      .order('successful_orders', { ascending: false })
      .order('id', { ascending: true })
      .limit(getPublishedBusinessLimit(requestedLimit))

    if (error) {
      console.error('[data] getPublishedBusinessesByArea error:', error.message)
      return []
    }

    const publishedRows = onlyPublicBusinessRows(data)
    const normalized = await normalizeBusinesses(publishedRows, supabase)
    return normalized.sort((a, b) => getBusinessReputationScore(b) - getBusinessReputationScore(a))
  },
  ['businesses-published-by-area-v1', QA_DISCOVERY_CACHE_VARIANT],
  { revalidate: 60, tags: ['businesses'] },
)

const HOME_CATEGORY_PAGE_SIZE = 500

/**
 * A homepage category requires an approved custom label and at least one
 * published activity. Pending, rejected, draft and production QA rows stay hidden.
 */
export const getApprovedHomeCustomBusinessTypes = unstable_cache(
  async () => {
    const supabase = createServiceClient()
    const labels: string[] = []

    for (let offset = 0; ; offset += HOME_CATEGORY_PAGE_SIZE) {
      const { data, error } = shouldIncludeQaFixturesInLocalDemo()
        ? await supabase
            .from('businesses')
            .select('slug, custom_business_type')
            .eq('is_published', true)
            .eq('business_type', 'misc')
            .eq('business_type_status', 'approved')
            .not('custom_business_type', 'is', null)
            .order('slug', { ascending: true })
            .range(offset, offset + HOME_CATEGORY_PAGE_SIZE - 1)
        : await supabase
            .from('businesses')
            .select('slug, custom_business_type')
            .eq('is_published', true)
            .eq('business_type', 'misc')
            .eq('business_type_status', 'approved')
            .not('custom_business_type', 'is', null)
            .not('slug', 'ilike', 'demo-%')
            .not('slug', 'ilike', 'qa-test-%')
            .not('slug', 'ilike', 'eah-qa-test-%')
            .order('slug', { ascending: true })
            .range(offset, offset + HOME_CATEGORY_PAGE_SIZE - 1)

      if (error) {
        console.error('[data] getApprovedHomeCustomBusinessTypes error:', error.message)
        return []
      }

      for (const row of data ?? []) {
        if (typeof row.custom_business_type === 'string') {
          labels.push(row.custom_business_type)
        }
      }

      if (!data || data.length < HOME_CATEGORY_PAGE_SIZE) break
    }

    return normalizeApprovedCustomBusinessTypes(labels)
  },
  ['home-approved-custom-business-types-v3', QA_DISCOVERY_CACHE_VARIANT],
  { revalidate: 60, tags: ['businesses'] },
)

export type PublishedBusinessCountOptions = {
  approvedCustomType?: string
  area?: string
  newOnly?: boolean
  featuredOnly?: boolean
}

/** Count published activities under exactly the same eligibility filters as discovery sections. */
export const getPublishedBusinessCount = unstable_cache(
  async (options: PublishedBusinessCountOptions = {}): Promise<number | null> => {
    try {
      const supabase = createServiceClient()
      let query = supabase
        .from('businesses')
        .select('id', { count: 'exact', head: true })
        .eq('is_published', true)

      if (!shouldIncludeQaFixturesInLocalDemo()) {
        query = query
          .not('slug', 'ilike', 'demo-%')
          .not('slug', 'ilike', 'qa-test-%')
          .not('slug', 'ilike', 'eah-qa-test-%')
      }

      if (options.approvedCustomType !== undefined) {
        const cleanType = options.approvedCustomType.trim()
        if (!cleanType || cleanType.length > 80) return 0
        query = query
          .eq('business_type', 'misc')
          .eq('business_type_status', 'approved')
          .eq('custom_business_type', cleanType)
      }
      if (options.area !== undefined) {
        const cleanArea = options.area.trim()
        if (!cleanArea || cleanArea.length > 120) return 0
        query = query.eq('area', cleanArea)
      }

      const now = new Date().toISOString()
      if (options.newOnly) {
        query = query
          .eq('is_new_project', true)
          .or(`new_until.is.null,new_until.gte.${now}`)
      }
      if (options.featuredOnly) {
        query = query
          .eq('is_featured', true)
          .or(`featured_until.is.null,featured_until.gte.${now}`)
      }

      const { count, error } = await query
      if (error) {
        console.error('[data] getPublishedBusinessCount error:', error.message)
        return null
      }
      return count ?? 0
    } catch (error) {
      console.error(
        '[data] getPublishedBusinessCount unavailable:',
        error instanceof Error ? error.message : 'unknown error',
      )
      return null
    }
  },
  ['businesses-published-count-v4', QA_DISCOVERY_CACHE_VARIANT],
  { revalidate: 60, tags: ['businesses'] },
)

// ═══════════════════════════════════════════════════════════
// 2. الأنشطة المميزة (Featured)
// ═══════════════════════════════════════════════════════════

export const getFeaturedBusinesses = unstable_cache(
  async (limit?: number): Promise<PublicBusiness[]> => {
    const supabase = createServiceClient()
    const pageSize = 200
    const rows: unknown[] = []

    for (let offset = 0; ; offset += pageSize) {
      let query = supabase
        .from('businesses')
        .select(BUSINESS_COLUMNS)
        .eq('is_published', true)
      if (!shouldIncludeQaFixturesInLocalDemo()) {
        query = query
          .not('slug', 'ilike', 'demo-%')
          .not('slug', 'ilike', 'qa-test-%')
          .not('slug', 'ilike', 'eah-qa-test-%')
      }
      query = query
        .eq('is_featured', true)
        .or(`featured_until.is.null,featured_until.gte.${new Date().toISOString()}`)
        .order('featured_pin', { ascending: false })
        .order('featured_order', { ascending: true })
        .order('rating_count', { ascending: false })
        .order('rating_avg', { ascending: false })
        .order('successful_orders', { ascending: false })
        .order('is_verified', { ascending: false })
        .order('id', { ascending: true })
        .range(offset, offset + pageSize - 1)

      if (typeof limit === 'number' && Number.isFinite(limit) && limit > 0) {
        query = query.limit(Math.min(pageSize, Math.max(1, Math.ceil(limit - rows.length))))
      }

      const { data, error } = await query
      if (error) {
        console.error('[data] getFeaturedBusinesses error:', error.message)
        return []
      }

      rows.push(...(data ?? []))
      if (!data || data.length < pageSize || (typeof limit === 'number' && rows.length >= limit)) {
        break
      }
    }

    const selected =
      typeof limit === 'number' && Number.isFinite(limit) && limit > 0
        ? rows.slice(0, Math.floor(limit))
        : rows
    return await normalizeBusinesses(selected, supabase)
  },
  ['businesses-featured-v6', QA_DISCOVERY_CACHE_VARIANT],
  { revalidate: 60, tags: ['businesses', 'featured'] },
)
// ═══════════════════════════════════════════════════════════
// 3. بدايات (New projects — مشاريع لسه فاتحة)
// ═══════════════════════════════════════════════════════════

export const getNewBusinesses = unstable_cache(
  async (limit = 10): Promise<PublicBusiness[]> => {
    const supabase = createServiceClient()
    let query = supabase
      .from('businesses')
      .select(BUSINESS_COLUMNS)
      .eq('is_published', true)
    if (!shouldIncludeQaFixturesInLocalDemo()) {
      query = query
        .not('slug', 'ilike', 'demo-%')
        .not('slug', 'ilike', 'qa-test-%')
        .not('slug', 'ilike', 'eah-qa-test-%')
    }
    const { data, error } = await query
      .eq('is_new_project', true)
      .or(`new_until.is.null,new_until.gte.${new Date().toISOString()}`)
      .order('new_until', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) {
      console.error('[data] getNewBusinesses error:', error.message)
      return []
    }
    return await normalizeBusinesses(data, supabase)
  },
  ['businesses-new-v5', QA_DISCOVERY_CACHE_VARIANT],
  { revalidate: 60, tags: ['businesses', 'new'] },
)

// ═══════════════════════════════════════════════════════════
// 4. حسب النوع (للتصنيفات)
// ═══════════════════════════════════════════════════════════

export const getBusinessesByType = unstable_cache(
  async (type: BusinessType, limit = 20): Promise<PublicBusiness[]> => {
    const supabase = createServiceClient()
    let query = supabase
      .from('businesses')
      .select(BUSINESS_COLUMNS)
      .eq('is_published', true)
    if (!shouldIncludeQaFixturesInLocalDemo()) {
      query = query
        .not('slug', 'ilike', 'demo-%')
        .not('slug', 'ilike', 'qa-test-%')
        .not('slug', 'ilike', 'eah-qa-test-%')
    }
    const { data, error } = await query
      .eq('business_type', type)
      .order('rating_count', { ascending: false })
      .order('rating_avg', { ascending: false })
      .order('successful_orders', { ascending: false })
      .order('is_verified', { ascending: false })
      .limit(limit)

    if (error) {
      console.error('[data] getBusinessesByType error:', error.message)
      return []
    }
    return await normalizeBusinesses(data, supabase)
  },
  ['businesses-by-type-v5', QA_DISCOVERY_CACHE_VARIANT],
  { revalidate: 60, tags: ['businesses'] },
)

// ═══════════════════════════════════════════════════════════
// 4.5. Top Businesses (للـ fallback في Featured)
// ═══════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════
// 5. الفرص (Opportunities)
// ═══════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════
// 6. نشاط واحد (slug)
// ═══════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════
// 7. الأنشطة الترند (Trending)
// ═══════════════════════════════════════════════════════════

export const getTrendingBusinesses = unstable_cache(
  async (limit = 10): Promise<PublicBusiness[]> => {
    const supabase = createServiceClient()
    const pageSize = 200
    const concurrency = 4
    let countQuery = supabase
      .from('businesses')
      .select('id', { count: 'exact', head: true })
      .eq('is_published', true)
    if (!shouldIncludeQaFixturesInLocalDemo()) {
      countQuery = countQuery
        .not('slug', 'ilike', 'demo-%')
        .not('slug', 'ilike', 'qa-test-%')
        .not('slug', 'ilike', 'eah-qa-test-%')
    }
    const { count, error: countError } = await countQuery

    if (countError || count === null) {
      console.error('[data] getTrendingBusinesses count error:', countError?.message)
      return []
    }
    if (count === 0) return []

    const offsets = Array.from(
      { length: Math.ceil(count / pageSize) },
      (_, index) => index * pageSize,
    )
    const rows: unknown[] = []

    for (let index = 0; index < offsets.length; index += concurrency) {
      const pageResults = await Promise.all(
        offsets.slice(index, index + concurrency).map((offset) => {
          let query = supabase
            .from('businesses')
            .select(BUSINESS_COLUMNS)
            .eq('is_published', true)
          if (!shouldIncludeQaFixturesInLocalDemo()) {
            query = query
              .not('slug', 'ilike', 'demo-%')
              .not('slug', 'ilike', 'qa-test-%')
              .not('slug', 'ilike', 'eah-qa-test-%')
          }
          return query.order('id', { ascending: true }).range(offset, offset + pageSize - 1)
        }),
      )
      const failedPage = pageResults.find((result) => result.error)
      if (failedPage?.error) {
        console.error('[data] getTrendingBusinesses page error:', failedPage.error.message)
        return []
      }
      for (const result of pageResults) rows.push(...(result.data ?? []))
    }

    // Every published row participates in scoring, but only the winning candidates
    // need the additional contact/order-availability lookups performed by normalization.
    const safeLimit = Number.isFinite(limit) ? Math.max(0, Math.floor(limit)) : 10
    const ranked = sortByTrend(rows as Business[])
    return normalizeBusinesses(ranked.slice(0, safeLimit), supabase)
  },
  ['businesses-trending-v6', QA_DISCOVERY_CACHE_VARIANT],
  { revalidate: 60, tags: ['businesses', 'trending'] },
)

// ═══════════════════════════════════════════════════════════
// 8. العروض النشطة (Offers — للـ Home)
// ═══════════════════════════════════════════════════════════

export type Offer = {
  id: string
  title: string
  description: string | null
  price: number | null
  image_url: string | null
  starts_at: string | null
  ends_at: string | null
  created_at: string
  business: {
    id: string
    slug: string
    name: string
    area: string | null
    is_verified: boolean
    rating_avg: number
  } | null
}

export const getActiveOffers = unstable_cache(
  async (limit = 8): Promise<Offer[]> => {
    const supabase = createServiceClient()
    const now = new Date().toISOString()
    let query = supabase
      .from('offers')
      .select(
        `
        id, title, description, price, image_url, starts_at, ends_at, created_at,
        business:businesses!inner(id, slug, name, area, is_verified, rating_avg, rating_count, successful_orders, is_published)
      `,
      )
      .eq('is_published', true)
      .eq('business.is_published', true)
    if (!shouldIncludeQaFixturesInLocalDemo()) {
      query = query
        .not('business.slug', 'ilike', 'demo-%')
        .not('business.slug', 'ilike', 'qa-test-%')
        .not('business.slug', 'ilike', 'eah-qa-test-%')
    }
    const { data, error } = await query
      .or(buildActiveOfferScheduleFilter(now))
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) {
      console.error('[data] getActiveOffers error:', error.message)
      return []
    }
    return (data ?? []) as unknown as Offer[]
  },
  ['offers-active-v4', QA_DISCOVERY_CACHE_VARIANT],
  { revalidate: 60, tags: ['offers'] },
)

/** Exact count using the same publication, QA and schedule rules as active offers. */
export const getActiveOfferCount = unstable_cache(
  async (): Promise<number | null> => {
    try {
      const supabase = createServiceClient()
      const now = new Date().toISOString()
      let query = supabase
        .from('offers')
        .select('id, business:businesses!inner(id, slug, is_published)', {
          count: 'exact',
          head: true,
        })
        .eq('is_published', true)
        .eq('business.is_published', true)
        .or(buildActiveOfferScheduleFilter(now))

      if (!shouldIncludeQaFixturesInLocalDemo()) {
        query = query
          .not('business.slug', 'ilike', 'demo-%')
          .not('business.slug', 'ilike', 'qa-test-%')
          .not('business.slug', 'ilike', 'eah-qa-test-%')
      }

      const { count, error } = await query
      if (error) {
        console.error('[data] getActiveOfferCount error:', error.message)
        return null
      }
      return count ?? 0
    } catch (error) {
      console.error(
        '[data] getActiveOfferCount unavailable:',
        error instanceof Error ? error.message : 'unknown error',
      )
      return null
    }
  },
  ['offers-active-count-v1', QA_DISCOVERY_CACHE_VARIANT],
  { revalidate: 60, tags: ['offers'] },
)

// ═══════════════════════════════════════════════════════════
// 9. القريب منك (Nearby)
// ═══════════════════════════════════════════════════════════

export const getNearbyBusinesses = unstable_cache(
  async (area?: string, limit = 4): Promise<PublicBusiness[]> => {
    const supabase = createServiceClient()
    let q = supabase
      .from('businesses')
      .select(BUSINESS_COLUMNS)
      .eq('is_published', true)
    if (!shouldIncludeQaFixturesInLocalDemo()) {
      q = q.not('slug', 'ilike', 'demo-%').not('slug', 'ilike', 'qa-test-%').not('slug', 'ilike', 'eah-qa-test-%')
    }

    if (area) q = q.eq('area', area)

    const { data, error } = await q
      .order('rating_count', { ascending: false })
      .order('rating_avg', { ascending: false })
      .order('successful_orders', { ascending: false })
      .order('is_verified', { ascending: false })
      .limit(limit)

    if (error) {
      console.error('[data] getNearbyBusinesses error:', error.message)
      return []
    }
    return await normalizeBusinesses(data, supabase)
  },
  ['businesses-nearby-v5', QA_DISCOVERY_CACHE_VARIANT],
  { revalidate: 300, tags: ['businesses'] },
)


/**
 * Server-only QA preview reader. Call only after the centralized request gate
 * authorizes the private preview or an authenticated super-admin; never cached.
 */
export async function getAdminQaPreviewBusinesses(
  authorizedSuperAdmin: boolean,
  limit = 100,
): Promise<Business[]> {
  if (!authorizedSuperAdmin) return []

  const supabase = createServiceClient()
  const safeLimit = Number.isFinite(limit) ? Math.min(100, Math.max(1, Math.floor(limit))) : 100
  const { data, error } = await supabase
    .from('businesses')
    .select(BUSINESS_COLUMNS)
    .eq('is_published', true)
    .or('slug.ilike.demo-%,slug.ilike.qa-test-%,slug.ilike.eah-qa-test-%')
    .order('business_type', { ascending: true })
    .order('name', { ascending: true })
    .limit(safeLimit)

  if (error) {
    console.error('[qa-preview] business query failed:', error.message)
    return []
  }

  return (await normalizeBusinesses(data, supabase, { includeInternalSignals: true })).map(disableQaPreviewBusinessActions)
}

/** Active published QA offers for the same server-authorized preview. */
export async function getAdminQaPreviewOffers(
  authorizedSuperAdmin: boolean,
  previewBusinessIds: readonly string[],
  limit = 30,
): Promise<Offer[]> {
  const safeBusinessIds = [...new Set(previewBusinessIds.filter((id) => id.trim().length > 0))]
  if (!authorizedSuperAdmin || safeBusinessIds.length === 0) return []

  const supabase = createServiceClient()
  const now = new Date().toISOString()
  const safeLimit = Number.isFinite(limit) ? Math.min(50, Math.max(1, Math.floor(limit))) : 30
  const { data, error } = await supabase
    .from('offers')
    .select(
      `
      id, title, description, price, image_url, starts_at, ends_at, created_at,
      business:businesses!inner(id, slug, name, area, is_verified, rating_avg, rating_count, successful_orders, is_published)
    `,
    )
    .eq('is_published', true)
    .eq('business.is_published', true)
    .in('business_id', safeBusinessIds)
    .or(buildActiveOfferScheduleFilter(now))
    .order('created_at', { ascending: false })
    .limit(safeLimit)

  if (error) {
    console.error('[qa-preview] offer query failed:', error.message)
    return []
  }

  const rows = (data ?? []) as unknown as Array<Record<string, unknown>>
  const qaRows = rows.filter((row) => {
    const relation = row.business as
      | { slug?: string }
      | Array<{ slug?: string }>
      | null
    return isQaFixtureBusinessRelation(relation)
  })

  return qaRows as unknown as Offer[]
}
