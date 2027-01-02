import { createPublicClient } from '@/lib/supabase/public'
import { mapSlotInventory, type SlotInventoryResult } from '@/lib/ads/slot-inventory'

// ═══════════════════════════════════════════════════════════
// EAH — Subscriptions Data
// ═══════════════════════════════════════════════════════════

export type PlanFeatureKey =
  | 'basic_listing'
  | 'whatsapp_orders'
  | 'online_orders'
  | 'reply_to_reviews'
  | 'public_stats'
  | 'featured_badge'
  | 'verified_badge'
  | 'basic_stats'
  | 'full_stats'
  | 'offers_gallery'
  | 'featured_home'
  | 'trend_eligibility'
  | 'pdf_reports'
  | 'crm_basic'
  | 'crm_full'
  | 'dedicated_support'

export type SubscriptionPlan = {
  id: string
  code: string
  name_ar: string
  description: string | null
  price_egp: number
  duration_days: number
  trial_days: number
  features: PlanFeatureKey[]
  display_order: number
}

export type AdSlot = {
  id: string
  code: string
  name_ar: string
  description: string | null
  base_price_egp: number
  max_concurrent: number
  display_order: number
}

export function normalizePlanFeatures(code: string, rawFeatures: unknown): PlanFeatureKey[] {
  const features = Array.isArray(rawFeatures)
    ? rawFeatures.filter(
        (feature): feature is PlanFeatureKey =>
          typeof feature === 'string' &&
          Object.prototype.hasOwnProperty.call(FEATURE_LABEL, feature),
      )
    : []
  const normalized: PlanFeatureKey[] = []
  for (const feature of features) {
    if (feature !== 'basic_stats' && feature !== 'verified_badge') normalized.push(feature)
  }

  if (code === 'basic') normalized.push('basic_stats')
  return [...new Set(normalized)]
}

export async function getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
  const supabase = createPublicClient()
  const { data, error } = await supabase
    .from('subscription_plans')
    .select(
      'id, code, name_ar, description, price_egp, duration_days, trial_days, features, display_order',
    )
    .eq('is_active', true)
    .order('display_order', { ascending: true })

  if (error) return []
  return (data ?? []).map((p) => ({
    ...p,
    price_egp: Number(p.price_egp),
    features: normalizePlanFeatures(p.code, p.features),
  })) as SubscriptionPlan[]
}

export async function getAdSlots(): Promise<SlotInventoryResult<AdSlot>> {
  try {
    const supabase = createPublicClient()
    const query = await supabase
      .from('ad_slots')
      .select('id, code, name_ar, description, base_price_egp, max_concurrent, display_order')
      .eq('is_active', true)
      .order('display_order', { ascending: true })

    const result = mapSlotInventory(query, (slot) => ({
      ...slot,
      base_price_egp: Number(slot.base_price_egp),
    })) as SlotInventoryResult<AdSlot>

    if (!result.ok) {
      console.error(
        '[subscriptions] active ad slot read failed:',
        query.error?.message ?? 'unknown error',
      )
    }

    return result
  } catch (error) {
    console.error(
      '[subscriptions] public ad slot reader unavailable:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return { ok: false }
  }
}

// ─── Labels ───
export const FEATURE_LABEL: Record<PlanFeatureKey, string> = {
  basic_listing: 'صفحة نشاط كاملة',
  whatsapp_orders: 'استقبال طلبات على واتساب',
  online_orders: 'استقبال طلبات أونلاين داخل EAH',
  reply_to_reviews: 'رد على تقييمات المستخدمين',
  public_stats: 'إحصائيات أساسية عامة',
  featured_badge: 'شارة "مميز"',
  verified_badge: 'إظهار حالة التوثيق بعد اعتماد النشاط',
  basic_stats: 'إحصائيات الزوار والاتصالات',
  full_stats: 'إحصائيات متقدمة + مصادر الزيارات',
  offers_gallery: 'اعرض عروضك للعملاء',
  featured_home: 'ظهور في الرئيسية',
  trend_eligibility: 'فرصة دخول الترند',
  pdf_reports: 'تقارير PDF شهرية',
  crm_basic: 'CRM بسيط (قائمة المتابعين)',
  crm_full: 'CRM كامل + تصدير CSV',
  dedicated_support: 'دعم مخصص + أولوية رد',
}
