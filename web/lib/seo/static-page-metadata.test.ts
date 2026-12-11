import { describe, expect, it } from 'vitest'
import { SITE_URL } from '@/lib/site-config'
import { buildPublicPageSocialMetadata } from './static-page-metadata'

describe('public static-page social metadata', () => {
  it('uses an absolute canonical and localized social previews for the route', () => {
    const metadata = buildPublicPageSocialMetadata('/contact', 'تواصل معانا', 'قنوات التواصل الرسمية في EAH')
    const canonical = new URL('/contact', SITE_URL).toString()
    expect(metadata.alternates?.canonical).toBe(canonical)
    expect(metadata.openGraph).toMatchObject({ type: 'website', locale: 'ar_EG', siteName: 'EAH', url: canonical, title: 'تواصل معانا | EAH' })
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image', title: 'تواصل معانا | EAH' })
  })
})
