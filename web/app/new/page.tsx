import type { Metadata } from 'next'
import { getNewBusinesses } from '@/lib/data'
import { getPublishedBusinessCount } from '@/lib/data/businesses'
import { isCatalogueReadUnavailable } from '@/lib/data/catalogue-availability'
import { SunriseIcon } from '@/components/icons'
import SectionLayout from '@/components/section-layout'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'بدايات',
  description: 'مشاريع لسه فاتحة في شبين القناطر والقرى حواليها — ادعمهم',
}

export default async function NewPage() {
  const [businessesResult, countResult] = await Promise.allSettled([
    getNewBusinesses(200),
    getPublishedBusinessCount({ newOnly: true }),
  ])
  const businesses = businessesResult.status === 'fulfilled' ? businessesResult.value : []
  const count = countResult.status === 'fulfilled' ? countResult.value : null
  const unavailable = isCatalogueReadUnavailable({
    listFailed: businessesResult.status === 'rejected',
    listLength: businesses.length,
    count,
  })

  return (
    <SectionLayout
      activeKey="new"
      title="بدايات"
      Icon={SunriseIcon}
      tone="gold"
      businesses={businesses}
      unavailable={unavailable}
      emptyTitle="لسه مفيش بدايات منشورة"
      emptyDescription="المشاريع الجديدة والمعتمدة هتظهر هنا بمجرد نشرها."
    />
  )
}
