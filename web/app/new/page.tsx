import type { Metadata } from 'next'
import { getNewBusinesses } from '@/lib/data'
import { getPublishedBusinessCount } from '@/lib/data/businesses'
import { getAdminQaPreviewData, mergeQaPreviewById } from '@/lib/data/admin-qa-preview'
import { isCatalogueReadUnavailable } from '@/lib/data/catalogue-availability'
import { toPublicBusiness } from '@/lib/data/public-business'
import { SunriseIcon } from '@/components/icons'
import SectionLayout from '@/components/section-layout'

import { SITE_URL } from '@/lib/site-config'
import { isPublicSearchIndexingEnabled } from '@/lib/seo/public-indexing'
export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ qaPreview?: string }>
}): Promise<Metadata> {
  const params = await searchParams
  const count = await (getPublishedBusinessCount({ newOnly: true }))
  const indexable = isPublicSearchIndexingEnabled() && params.qaPreview !== '1' && count !== null && count > 0

  return {
    title: 'الجديد',
    description: 'المشاريع والأنشطة الجديدة المنشورة في شبين القناطر والقرى القريبة.',
    alternates: { canonical: `${SITE_URL}/new` },
    robots: { index: indexable, follow: true },
  }
}

export const dynamic = 'force-dynamic'

export default async function NewPage({
  searchParams,
}: {
  searchParams: Promise<{ qaPreview?: string }>
}) {
  const params = await searchParams
  const preview = await getAdminQaPreviewData(params.qaPreview === '1')
  const [businessesResult, countResult] = await Promise.allSettled([
    getNewBusinesses(200),
    getPublishedBusinessCount({ newOnly: true }),
  ])
  const publicBusinesses = businessesResult.status === 'fulfilled' ? businessesResult.value : []
  const businesses = mergeQaPreviewById(
    publicBusinesses,
    preview.businesses.filter((business) => business.is_new_project).map(toPublicBusiness),
  )
  const count = countResult.status === 'fulfilled' ? countResult.value : null
  const unavailable = isCatalogueReadUnavailable({
    listFailed: businessesResult.status === 'rejected',
    listLength: businesses.length,
    count,
  })

  return (
    <SectionLayout
      activeKey="new"
      title="الجديد"
      Icon={SunriseIcon}
      tone="gold"
      businesses={businesses}
      qaPreview={preview.enabled}
      unavailable={unavailable}
      emptyTitle="لسه مفيش بدايات منشورة"
      emptyDescription="المشاريع الجديدة والمعتمدة هتظهر هنا بمجرد نشرها."
    />
  )
}
