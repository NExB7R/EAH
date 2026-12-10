import 'server-only'
import { unstable_cache } from 'next/cache'
import { getAdServingLimit } from '@/lib/ads/slot-capacity'
import { mapSlotInventory, type SlotInventoryResult } from '@/lib/ads/slot-inventory'
import { createServiceClient } from '@/lib/supabase/service'
import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/auth/admin'
import { requireMerchantBusiness } from '@/lib/auth/merchant'
import {
  isEligiblePublicBusinessReference,
  QA_DISCOVERY_CACHE_VARIANT,
} from './published-business-pool'

// ═══════════════════════════════════════════════════════════
// EAH — Ads Data
// ═══════════════════════════════════════════════════════════

export type AdSlotCode =
  | 'home_banner'
  | 'home_feed'
  | 'home_footer'
  | 'category_banner'
  | 'trend_pin'

export type ActiveAd = {
  id: string
  title: string
  image_url: string | null
  link_url: string | null
  business: {
    slug: string
    name: string
  } | null
}

export type MerchantAd = {
  id: string
  slot_id: string
  slot_name: string
  slot_code: string
  title: string
  image_url: string | null
  link_url: string | null
  status: 'pending' | 'active' | 'paused' | 'expired' | 'rejected'
  starts_at: string | null
  ends_at: string | null
  impressions: number
  clicks: number
  rejected_reason: string | null
  created_at: string
}

export type AdminAd = MerchantAd & {
  business_name: string
  business_slug: string
  business_id: string
}

export type AdsReadResult<T> = SlotInventoryResult<T>

// ─── Public: إعلانات نشطة لـ slot معين ───

export const getActiveAdsForSlot = unstable_cache(
  async (slotCode: AdSlotCode, limit?: number): Promise<ActiveAd[]> => {
    let supabase: ReturnType<typeof createServiceClient>
    try {
      supabase = createServiceClient()
    } catch (error) {
      console.error(
        '[data] getActiveAdsForSlot service client unavailable:',
        error instanceof Error ? error.message : 'unknown error',
      )
      return []
    }

    const { data: slot, error: slotError } = await supabase
      .from('ad_slots')
      .select('id, max_concurrent')
      .eq('code', slotCode)
      .eq('is_active', true)
      .maybeSingle()

    if (slotError) {
      console.error('[data] getActiveAdsForSlot slot lookup failed:', slotError.message)
      return []
    }
    if (!slot) return []

    const now = new Date().toISOString()
    const safeLimit = getAdServingLimit(limit, Number(slot.max_concurrent ?? 1))
    const { data, error } = await supabase
      .from('ads')
      .select(
        `
        id, title, image_url, link_url, business_id, target_business_id,
        business:businesses!ads_business_id_fkey(slug, name, is_published),
        target_business:businesses!ads_target_business_id_fkey(slug, name, is_published)
      `,
      )
      .eq('slot_id', slot.id)
      .eq('status', 'active')
      .or(`starts_at.is.null,starts_at.lte.${now}`)
      .or(`ends_at.is.null,ends_at.gt.${now}`)
      .order('created_at', { ascending: false })
      .limit(Math.min(safeLimit * 3, 30))

    if (error) {
      console.error('[data] getActiveAdsForSlot error:', error.message)
      return []
    }

    return (data ?? [])
      .flatMap((r) => {
        type RelatedBusiness = { slug: string; name: string; is_published: boolean }
        const normalizeRelation = (
          value: RelatedBusiness | RelatedBusiness[] | null,
        ): RelatedBusiness | null => (Array.isArray(value) ? (value[0] ?? null) : value)

        const business = normalizeRelation(r.business as RelatedBusiness | RelatedBusiness[] | null)
        const targetBusiness = normalizeRelation(
          r.target_business as RelatedBusiness | RelatedBusiness[] | null,
        )

        // The live schema has two separate business foreign keys. Validate every populated
        // reference; otherwise a target_business_id QA ad can be mistaken for a standalone ad.
        if (
          (r.business_id && !isEligiblePublicBusinessReference(business)) ||
          (r.target_business_id && !isEligiblePublicBusinessReference(targetBusiness))
        ) {
          return []
        }

        const linkedBusiness = targetBusiness ?? business
        return [
          {
            id: r.id,
            title: r.title,
            image_url: r.image_url,
            link_url: r.link_url,
            business: linkedBusiness
              ? { slug: linkedBusiness.slug, name: linkedBusiness.name }
              : null,
          },
        ]
      })
      .slice(0, safeLimit)
  },
  ['ads-active-slot-v3', QA_DISCOVERY_CACHE_VARIANT],
  { revalidate: 60, tags: ['ads'] },
)

// ─── Merchant: إعلانات نشاطي ───

export async function getMyAds(
  businessId: string,
): Promise<AdsReadResult<MerchantAd>> {
  const auth = await requireMerchantBusiness()
  if (!auth.ok || auth.biz.id !== businessId) return { ok: false }

  let admin: ReturnType<typeof createServiceClient>
  try {
    admin = createServiceClient()
  } catch {
    console.error('[ads] merchant ad reader is unavailable')
    return { ok: false }
  }

  try {
    // The live ads table deliberately has no browser-role SELECT grant.
    // Resolve the merchant's exact business first, then read only that owner's rows.
    const { data, error } = await admin
      .from('ads')
      .select(
        `
        id, slot_id, title, image_url, link_url, status,
        starts_at, ends_at, impressions, clicks, rejected_reason, created_at,
        slot:ad_slots(code, name_ar)
      `,
      )
      .eq('business_id', auth.biz.id)
      .eq('owner_profile_id', auth.userId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('[ads] merchant ad read failed:', error.message)
      return { ok: false }
    }

    return {
      ok: true,
      data: (data ?? []).map((r) => {
        const slot = r.slot as unknown as { code: string; name_ar: string } | null
        return {
          id: r.id,
          slot_id: r.slot_id,
          slot_name: slot?.name_ar ?? '—',
          slot_code: slot?.code ?? '—',
          title: r.title,
          image_url: r.image_url,
          link_url: r.link_url,
          status: r.status as MerchantAd['status'],
          starts_at: r.starts_at,
          ends_at: r.ends_at,
          impressions: r.impressions,
          clicks: r.clicks,
          rejected_reason: r.rejected_reason,
          created_at: r.created_at,
        }
      }),
    }
  } catch (error) {
    console.error(
      '[ads] merchant ad reader threw:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return { ok: false }
  }
}

// ─── Admin: كل الإعلانات ───

export async function getAllAds(): Promise<AdsReadResult<AdminAd>> {
  const auth = await requireAdmin()
  if (!auth.ok) return { ok: false }

  let admin: ReturnType<typeof createServiceClient>
  try {
    admin = createServiceClient()
  } catch {
    console.error('[ads] admin ad reader is unavailable')
    return { ok: false }
  }

  try {
    // Admin reads are server-only because the live ads table has no direct SELECT
    // grant to browser roles. The route and this data function both enforce admin.
    const { data, error } = await admin
      .from('ads')
      .select(
        `
        id, slot_id, title, image_url, link_url, status,
        starts_at, ends_at, impressions, clicks, rejected_reason, created_at,
        slot:ad_slots(code, name_ar),
        business:businesses!ads_business_id_fkey(id, slug, name),
        target_business:businesses!ads_target_business_id_fkey(id, slug, name)
      `,
      )
      .order('created_at', { ascending: false })

    if (error) {
      console.error('[ads] admin ad read failed:', error.message)
      return { ok: false }
    }

    return {
      ok: true,
      data: (data ?? []).map((r) => {
        const directBiz = r.business as unknown as { id: string; slug: string; name: string } | null
        const targetBiz = r.target_business as unknown as {
          id: string
          slug: string
          name: string
        } | null
        const biz = targetBiz ?? directBiz
        const slot = r.slot as unknown as { code: string; name_ar: string } | null
        return {
          id: r.id,
          slot_id: r.slot_id,
          slot_name: slot?.name_ar ?? '—',
          slot_code: slot?.code ?? '—',
          title: r.title,
          image_url: r.image_url,
          link_url: r.link_url,
          status: r.status as MerchantAd['status'],
          starts_at: r.starts_at,
          ends_at: r.ends_at,
          impressions: r.impressions,
          clicks: r.clicks,
          rejected_reason: r.rejected_reason,
          created_at: r.created_at,
          business_name: biz?.name ?? 'نشاط محذوف',
          business_slug: biz?.slug ?? '',
          business_id: biz?.id ?? '',
        }
      }),
    }
  } catch (error) {
    console.error(
      '[ads] admin ad reader threw:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return { ok: false }
  }
}

// ─── Slots (للـ merchant + admin) ───

export type SlotOption = {
  id: string
  code: string
  name_ar: string
  description: string | null
  base_price_egp: number
  max_concurrent: number
}

export async function getAdSlots(): Promise<AdsReadResult<SlotOption>> {
  try {
    const supabase = await createClient()
    const query = await supabase
      .from('ad_slots')
      .select('id, code, name_ar, description, base_price_egp, max_concurrent')
      .eq('is_active', true)
      .order('display_order', { ascending: true })

    const result = mapSlotInventory(query, (slot) => ({
      ...slot,
      base_price_egp: Number(slot.base_price_egp ?? 0),
      max_concurrent: Number(slot.max_concurrent ?? 1),
    })) as SlotInventoryResult<SlotOption>

    if (!result.ok) {
      console.error('[ads] active ad slot read failed:', query.error?.message ?? 'unknown error')
    }

    return result
  } catch (error) {
    console.error(
      '[ads] active ad slot reader unavailable:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return { ok: false }
  }
}
