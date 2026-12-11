import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site-config'
import { isPublicSearchIndexingEnabled } from '@/lib/seo/public-indexing'

export default function robots(): MetadataRoute.Robots {
  if (!isPublicSearchIndexingEnabled()) {
    return { rules: [{ userAgent: '*', allow: '/' }] }
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // Private pages publish noindex metadata and retain server-side authorization.
        // Allow crawlers to observe noindex; robots.txt is not an access-control boundary.
        disallow: ['/api/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
