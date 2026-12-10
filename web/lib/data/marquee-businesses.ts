import { unstable_cache } from 'next/cache'
import { createServiceClient } from '@/lib/supabase/service'
import { uniqueById } from './marquee-rotation'
import {
  shouldIncludeQaFixturesInLocalDemo,
  QA_DISCOVERY_CACHE_VARIANT,
} from './published-business-pool'

// ═══════════════════════════════════════════════════════════
// EAH — Marquee Businesses (Home Hero)
//   • Lightweight query for home hero marquee (24 max)
//   • Cached 300s — separate from businesses.ts (SACRED)
//   • Returns featured first, then others (randomization
//     happens client-side in the Marquee component)
// ═══════════════════════════════════════════════════════════

export type MarqueeBusiness = {
  id: string
  name: string
  slug: string
  logo_url: string | null
  cover_image_url: string | null
  is_featured: boolean
  hook: string | null
  rating_avg: number
  rating_count: number
}

async function fetchMarqueeBusinesses(): Promise<MarqueeBusiness[]> {
  const supabase = createServiceClient()
  let query = supabase
    .from('businesses')
    .select('id, name, slug, logo_url, cover_image_url, is_featured, hook, rating_avg, rating_count')
    .eq('is_published', true)
  if (!shouldIncludeQaFixturesInLocalDemo()) {
    query = query.not('slug', 'ilike', 'demo-%').not('slug', 'ilike', 'qa-test-%').not('slug', 'ilike', 'eah-qa-test-%')
  }
  const { data, error } = await query
    .order('is_featured', { ascending: false })
    .limit(24)

  if (error) {
    console.error('[marquee-businesses] query failed:', error.message)
    return []
  }

  return uniqueById((data as MarqueeBusiness[]) ?? [])
}

export const getMarqueeBusinesses = unstable_cache(
  fetchMarqueeBusinesses,
  ['marquee-businesses-v4', QA_DISCOVERY_CACHE_VARIANT],
  {
  revalidate: 300,
  tags: ['businesses'],
})
