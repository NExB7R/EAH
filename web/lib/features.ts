import 'server-only'
import { unstable_cache } from 'next/cache'
import { createServiceClient } from '@/lib/supabase/service'
import { shouldIncludeQaFixturesInLocalDemo, QA_DISCOVERY_CACHE_VARIANT } from './data/published-business-pool'
import { applyLocalDemoHomeFeatures, DEFAULT_FLAGS, type FeatureFlags } from './features-shared'

// ═══════════════════════════════════════════════════════════
// EAH — Feature Flags (Server reader)
// ═══════════════════════════════════════════════════════════

export type { FeatureFlags } from './features-shared'
export { DEFAULT_FLAGS } from './features-shared'

async function readFlagsRaw(): Promise<FeatureFlags> {
  try {
    const service = createServiceClient()
    const { data } = await service
      .from('app_settings')
      .select('value')
      .eq('key', 'features')
      .maybeSingle()

    if (!data?.value) return applyLocalDemoHomeFeatures(DEFAULT_FLAGS, shouldIncludeQaFixturesInLocalDemo())
    return applyLocalDemoHomeFeatures(
      { ...DEFAULT_FLAGS, ...(data.value as Partial<FeatureFlags>) },
      shouldIncludeQaFixturesInLocalDemo(),
    )
  } catch {
    return applyLocalDemoHomeFeatures(DEFAULT_FLAGS, shouldIncludeQaFixturesInLocalDemo())
  }
}

export const getFeatureFlags = unstable_cache(readFlagsRaw, ['feature-flags', QA_DISCOVERY_CACHE_VARIANT], {
  revalidate: 60,
  tags: ['features'],
})

export async function isFeatureEnabled<K extends keyof FeatureFlags>(flag: K): Promise<boolean> {
  const flags = await getFeatureFlags()
  return flags[flag]
}
