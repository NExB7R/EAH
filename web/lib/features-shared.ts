// ═══════════════════════════════════════════════════════════
// EAH — Feature Flags (Shared — Client + Server)
// ⚠️ ممنوع أي import server-only هنا
// ═══════════════════════════════════════════════════════════

export type FeatureFlags = {
  featured_enabled: boolean
  trends_enabled: boolean
  offers_enabled: boolean
  new_enabled: boolean
  nearby_enabled: boolean
  ai_agent_enabled: boolean
  support_bot_enabled: boolean
  push_enabled: boolean
  qr_enabled: boolean
  reviews_enabled: boolean
  orders_enabled: boolean
  announcements_enabled: boolean
  live_stats_enabled: boolean
}

export const DEFAULT_FLAGS: FeatureFlags = {
  featured_enabled: true,
  trends_enabled: true,
  offers_enabled: true,
  new_enabled: true,
  nearby_enabled: true,
  ai_agent_enabled: true,
  support_bot_enabled: true,
  push_enabled: true,
  qr_enabled: true,
  reviews_enabled: true,
  orders_enabled: true,
  announcements_enabled: true,
  // مخفي حالياً — يفتح لما يبقى عندنا زوار ونشاط
  live_stats_enabled: false,
}

/** Home sections may be force-enabled only in the guarded local QA demo. */
export function applyLocalDemoHomeFeatures(
  flags: FeatureFlags,
  isLocalDemo: boolean,
): FeatureFlags {
  if (!isLocalDemo) return flags

  return {
    ...flags,
    featured_enabled: true,
    trends_enabled: true,
    offers_enabled: true,
    new_enabled: true,
    nearby_enabled: true,
  }
}

export const FEATURE_META: Record<
  keyof FeatureFlags,
  { label: string; desc: string; group: 'home' | 'features' | 'system' }
> = {
  featured_enabled: {
    label: 'المميزون',
    desc: 'قسم المميزين في Home + صفحة /featured',
    group: 'home',
  },
  trends_enabled: {
    label: 'الترند',
    desc: 'قسم الترند في Home + صفحة /trends',
    group: 'home',
  },
  offers_enabled: {
    label: 'العروض',
    desc: 'قسم العروض في Home + صفحة /offers',
    group: 'home',
  },
  new_enabled: {
    label: 'بدايات',
    desc: 'قسم بدايات في Home + صفحة /new',
    group: 'home',
  },
  nearby_enabled: {
    label: 'قريب منك',
    desc: 'قسم قريب منك + صفحة /nearby',
    group: 'home',
  },
  ai_agent_enabled: {
    label: 'AI Agent (المساعد الذكي)',
    desc: 'Widget البحث والإرشاد العائم',
    group: 'features',
  },
  support_bot_enabled: {
    label: 'Support Bot (الدعم الفني)',
    desc: 'Bot /help للأسئلة الفنية',
    group: 'features',
  },
  push_enabled: {
    label: 'الإشعارات Push',
    desc: 'Web Push Notifications',
    group: 'features',
  },
  qr_enabled: {
    label: 'QR للبايع',
    desc: 'توليد QR للنشاط',
    group: 'features',
  },
  reviews_enabled: {
    label: 'التقييمات',
    desc: 'كتابة + قراءة التقييمات',
    group: 'system',
  },
  orders_enabled: {
    label: 'الطلبات',
    desc: 'OrderModal + flow كامل',
    group: 'system',
  },
  announcements_enabled: {
    label: 'إعلانات الإدارة',
    desc: 'بانر إعلاني في أعلى الموقع',
    group: 'system',
  },
  live_stats_enabled: {
    label: 'شريط الإحصائيات',
    desc: '8 عدادات فوق الفوتر (نشاط/مستخدمين/تقييمات/طلبات...)',
    group: 'system',
  },
}
