import type { Metadata } from 'next'
import { SITE_URL } from '@/lib/site-config'

export const homeMetadata: Metadata = {
  title: 'EAH — اللي نفسك فيه',
  description:
    'اكتشف أحسن المطاعم، الصيدليات، مكاتب التوصيل، والأنشطة المحلية في شبين القناطر والقرى حوالينها. تواصل مباشر، بدون وسيط، وبدون عمولة.',
  keywords: [
    'شبين القناطر',
    'أنشطة محلية',
    'مطاعم',
    'صيدليات',
    'توصيل',
    'EAH',
    'Egypt local discovery',
  ],
  openGraph: {
    type: 'website',
    locale: 'ar_EG',
    url: SITE_URL,
    siteName: 'EAH',
    title: 'EAH — اللي نفسك فيه',
    description: 'اكتشف أحسن الأماكن في شبين القناطر. تواصل مباشر، بدون وسيط، وبدون عمولة.',
    images: [{ url: `${SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: 'EAH' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'EAH — اللي نفسك فيه',
    description: 'منصة اكتشاف محلية — شبين القناطر والقرى حوالينها',
    images: [`${SITE_URL}/twitter-image`],
  },
  alternates: {
    canonical: SITE_URL,
  },
}

export const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'EAH',
  url: SITE_URL,
  logo: `${SITE_URL}/icon-512.png`,
  description: 'منصة اكتشاف محلية مصرية — من قلب شبين القناطر',
  areaServed: {
    '@type': 'City',
    name: 'شبين القناطر',
    containedInPlace: {
      '@type': 'AdministrativeArea',
      name: 'القليوبية',
      containedInPlace: { '@type': 'Country', name: 'مصر' },
    },
  },
}

export function buildOrganizationJsonLd(
  socialProfiles: readonly (string | null | undefined)[] = [],
): typeof organizationJsonLd & { sameAs?: string[] } {
  const sameAs = [
    ...new Set(
      socialProfiles.flatMap((value) => {
        if (!value?.trim()) return []
        try {
          const url = new URL(value)
          const approvedHosts = [
            'facebook.com',
            'fb.com',
            'instagram.com',
            't.me',
            'telegram.me',
            'tiktok.com',
            'whatsapp.com',
          ]
          const approvedHost = approvedHosts.some(
            (host) => url.hostname === host || url.hostname.endsWith('.' + host),
          )
          return url.protocol === 'https:' && approvedHost ? [url.toString()] : []
        } catch {
          return []
        }
      }),
    ),
  ]

  return sameAs.length > 0 ? { ...organizationJsonLd, sameAs } : organizationJsonLd
}

export const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'EAH',
  url: SITE_URL,
  inLanguage: 'ar-EG-u-nu-latn',
}
