import { unstable_cache } from 'next/cache'
import { createServiceClient } from '@/lib/supabase/service'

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
}

async function fetchMarqueeBusinesses(): Promise<MarqueeBusiness[]> {
  const supabase = createServiceClient()
  const { data, error } = await supabase
    .from('businesses')
    .select('id, name, slug, logo_url, cover_image_url, is_featured')
    .eq('is_published', true)
    .not('slug', 'ilike', 'qa-test-%')
    .not('slug', 'ilike', 'eah-qa-test-%')
    .order('is_featured', { ascending: false })
    .limit(24)

  if (error) {
    console.error('[marquee-businesses] query failed:', error.message)
    return []
  }

  return (data as MarqueeBusiness[]) ?? []
}

export const getMarqueeBusinesses = unstable_cache(
  fetchMarqueeBusinesses,
  ['marquee-businesses-v2'],
  {
  revalidate: 300,
  tags: ['businesses'],
})
