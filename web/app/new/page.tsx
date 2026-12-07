import type { Metadata } from 'next'
import { getNewBusinesses } from '@/lib/data'
import { getPublishedBusinessCount } from '@/lib/data/businesses'
import { getAdminQaPreviewData, mergeQaPreviewById } from '@/lib/data/admin-qa-preview'
import { isCatalogueReadUnavailable } from '@/lib/data/catalogue-availability'
import { SunriseIcon } from '@/components/icons'
import SectionLayout from '@/components/section-layout'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'الجديد',
  description: 'مشاريع لسه فاتحة في شبين القناطر والقرى حواليها — ادعمهم',
}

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
    preview.businesses.filter((business) => business.is_new_project),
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
