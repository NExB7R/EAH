import 'server-only'

import { createServiceClient } from '@/lib/supabase/service'
import { requireAdmin } from '@/lib/auth/admin'

export type ActiveAdSlotPrice = {
  slot_id: string
  duration_days: number
  price_egp: number
}

export type AdminAdSlotPrice = ActiveAdSlotPrice & {
  id: string
  is_active: boolean
  reviewed_at: string
  reviewed_by: string | null
  review_note: string | null
}

/**
 * Public pricing is a server-only, field-allowlisted projection. The live table
 * intentionally has no anon SELECT grant, so do not query it with the public
 * PostgREST key or let that expected denial fail the visitor's page.
 */
export async function getActiveAdSlotPricing(): Promise<ActiveAdSlotPrice[]> {
  try {
    const supabase = createServiceClient()
    const { data, error } = await supabase
      .from('ad_slot_pricing')
      .select('slot_id, duration_days, price_egp')
      .eq('is_active', true)
      .order('duration_days', { ascending: true })

    if (error) {
      // The duration-pricing migration is staged separately and may not be applied yet.
      console.error('[ad-pricing] public rates unavailable:', error.message)
      return []
    }

    return (data ?? [])
      .map((row) => ({
        slot_id: row.slot_id,
        duration_days: row.duration_days,
        price_egp: Number(row.price_egp),
      }))
      .filter((row) => row.price_egp > 0 && [14, 30, 90].includes(row.duration_days))
  } catch (error) {
    console.error(
      '[ad-pricing] public rate reader unavailable:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return []
  }
}

export type AdminAdSlotPricingResult = {
  available: boolean
  prices: AdminAdSlotPrice[]
}

/** Admin pricing metadata is read with service role only after admin verification. */
export async function getAdminAdSlotPricing(): Promise<AdminAdSlotPricingResult> {
  const auth = await requireAdmin()
  if (!auth.ok) return { available: false, prices: [] }

  let supabase: ReturnType<typeof createServiceClient>
  try {
    supabase = createServiceClient()
  } catch {
    console.error('[ad-pricing] server pricing client unavailable')
    return { available: false, prices: [] }
  }

  try {
    const { data, error } = await supabase
      .from('ad_slot_pricing')
      .select('id, slot_id, duration_days, price_egp, is_active, reviewed_at, reviewed_by, review_note')
      .order('slot_id', { ascending: true })
      .order('duration_days', { ascending: true })

    if (error) {
      console.error('[ad-pricing] admin rates unavailable:', error.message)
      return { available: false, prices: [] }
    }

    return {
      available: true,
      prices: (data ?? []).map((row) => ({
        id: row.id,
        slot_id: row.slot_id,
        duration_days: row.duration_days,
        price_egp: Number(row.price_egp),
        is_active: row.is_active,
        reviewed_at: row.reviewed_at,
        reviewed_by: row.reviewed_by,
        review_note: row.review_note,
      })),
    }
  } catch (error) {
    console.error(
      '[ad-pricing] admin rate reader unavailable:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return { available: false, prices: [] }
  }
}
