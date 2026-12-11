import type { Metadata } from 'next'
import { SITE_URL } from '@/lib/site-config'

/** Add one stable canonical and route-specific social preview to public static pages. */
export function buildPublicPageSocialMetadata(
  path: string,
  title: string,
  description: string,
): Pick<Metadata, 'alternates' | 'openGraph' | 'twitter'> {
  const canonical = new URL(path, SITE_URL).toString()
  const openGraphTitle = title + ' | EAH'
  return {
    alternates: { canonical },
    openGraph: {
      type: 'website',
      locale: 'ar_EG',
      siteName: 'EAH',
      url: canonical,
      title: openGraphTitle,
      description,
      images: [{ url: new URL('/opengraph-image', SITE_URL).toString(), width: 1200, height: 630, alt: 'EAH' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: openGraphTitle,
      description,
      images: [new URL('/twitter-image', SITE_URL).toString()],
    },
  }
}
