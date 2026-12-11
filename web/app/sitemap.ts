import type { MetadataRoute } from 'next'
import { createServiceClient } from '@/lib/supabase/service'
import { SITE_URL } from '@/lib/site-config'
import { isPublicSearchIndexingEnabled } from '@/lib/seo/public-indexing'
import { getActiveOfferCount, getPublishedBusinessCount } from '@/lib/data/businesses'
import { getActiveAreas } from '@/lib/data/areas'
import {
  getIndexableAreaDirectories,
  PHASE_ONE_LOCAL_SEO_AREAS,
} from '@/lib/seo/area-directory'

// ═══════════════════════════════════════════════════════════
// EAH — Sitemap
// ═══════════════════════════════════════════════════════════

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!isPublicSearchIndexingEnabled()) return []

  // static
  const staticPaths = [
    { url: '/', priority: 1.0, changeFrequency: 'daily' as const },
    { url: '/about', priority: 0.6, changeFrequency: 'monthly' as const },
    { url: '/trust', priority: 0.6, changeFrequency: 'monthly' as const },
    { url: '/help', priority: 0.6, changeFrequency: 'monthly' as const },
    { url: '/roadmap', priority: 0.5, changeFrequency: 'monthly' as const },
    { url: '/pricing', priority: 0.7, changeFrequency: 'monthly' as const },
    { url: '/advertise', priority: 0.6, changeFrequency: 'monthly' as const },
    { url: '/contact', priority: 0.5, changeFrequency: 'monthly' as const },
    { url: '/terms', priority: 0.3, changeFrequency: 'yearly' as const },
    { url: '/privacy', priority: 0.3, changeFrequency: 'yearly' as const },
    { url: '/cookies', priority: 0.3, changeFrequency: 'yearly' as const },
    { url: '/faq', priority: 0.5, changeFrequency: 'monthly' as const },
    { url: '/support-palestine', priority: 0.5, changeFrequency: 'monthly' as const },
  ]

  const staticEntries: MetadataRoute.Sitemap = staticPaths.map((p) => ({
    url: `${SITE_URL}${p.url}`,
    changeFrequency: p.changeFrequency,
    priority: p.priority,
  }))

  const [publishedCount, featuredCount, newCount, offersCount, activeAreas] = await Promise.all([
    getPublishedBusinessCount(),
    getPublishedBusinessCount({ featuredOnly: true }),
    getPublishedBusinessCount({ newOnly: true }),
    getActiveOfferCount(),
    getActiveAreas(),
  ])

  const inventoryEntries: MetadataRoute.Sitemap = []
  if (publishedCount !== null && publishedCount > 0) {
    inventoryEntries.push({ url: `${SITE_URL}/explore`, changeFrequency: 'daily', priority: 0.9 })
  }
  if (featuredCount !== null && featuredCount > 0) {
    inventoryEntries.push({ url: `${SITE_URL}/featured`, changeFrequency: 'daily', priority: 0.8 })
  }
  if (newCount !== null && newCount > 0) {
    inventoryEntries.push({ url: `${SITE_URL}/new`, changeFrequency: 'daily', priority: 0.75 })
  }
  if (offersCount !== null && offersCount > 0) {
    inventoryEntries.push({ url: `${SITE_URL}/offers`, changeFrequency: 'daily', priority: 0.8 })
  }

  const areaEntries: MetadataRoute.Sitemap = getIndexableAreaDirectories(activeAreas, PHASE_ONE_LOCAL_SEO_AREAS)
    .map((entry) => ({
      url: `${SITE_URL}/areas/${encodeURIComponent(entry.area)}`,
      changeFrequency: 'daily' as const,
      priority: 0.8,
    }))

  // Keep one sitemap below the protocol's 50,000-URL ceiling, including new area pages.
  const businessUrlLimit = Math.max(
    0,
    49900 - staticEntries.length - inventoryEntries.length - areaEntries.length,
  )
  const supabase = createServiceClient()
  const { data: businesses } = await supabase
    .from('businesses')
    .select('slug, updated_at')
    .eq('is_published', true)
    .not('slug', 'ilike', 'demo-%')
    .not('slug', 'ilike', 'qa-test-%')
    .not('slug', 'ilike', 'eah-qa-test-%')
    .order('is_verified', { ascending: false })
    .order('rating_count', { ascending: false })
    .order('rating_avg', { ascending: false })
    .order('successful_orders', { ascending: false })
    .limit(businessUrlLimit)

  const bizEntries: MetadataRoute.Sitemap = (businesses ?? []).map((b) => ({
    url: `${SITE_URL}/businesses/${encodeURIComponent(b.slug)}`,
    ...(b.updated_at ? { lastModified: new Date(b.updated_at) } : {}),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }))

  return [...staticEntries, ...inventoryEntries, ...areaEntries, ...bizEntries]
}
