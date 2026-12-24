import type { Metadata } from 'next'
import { getNearbyBusinesses } from '@/lib/data'
import { getPublishedBusinessCount } from '@/lib/data/businesses'
import { isCatalogueReadUnavailable } from '@/lib/data/catalogue-availability'
import { fairOrder } from '@/lib/fair-ranking'
import { MapPinIcon } from '@/components/icons'
import SecondaryHero from '@/components/secondary-hero'
import NearbyDirectory from '@/components/nearby-directory'
import { getAdminQaPreviewData, mergeQaPreviewById } from '@/lib/data/admin-qa-preview'
import { toPublicBusiness } from '@/lib/data/public-business'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'قريب منك',
  description: 'الأنشطة الأقرب لموقعك في شبين القناطر والقرى حواليها',
  robots: { index: false, follow: true },
}

export default async function NearbyPage({
  searchParams,
}: {
  searchParams: Promise<{ qaPreview?: string }>
}) {
  const params = await searchParams
  const preview = await getAdminQaPreviewData(params.qaPreview === '1')
  const [candidatesResult, countResult] = await Promise.allSettled([
    getNearbyBusinesses(undefined, 500),
    getPublishedBusinessCount(),
  ])
  const publicCandidates = candidatesResult.status === 'fulfilled' ? candidatesResult.value : []
  const candidates = mergeQaPreviewById(publicCandidates, preview.businesses.map(toPublicBusiness))
  const count = countResult.status === 'fulfilled' ? countResult.value : null
  const unavailable = isCatalogueReadUnavailable({
    listFailed: candidatesResult.status === 'rejected',
    listLength: candidates.length,
    count,
  })
  const businesses = fairOrder(candidates, 'nearby', {}, { topWindow: 10, maxPerType: 3 })

  return (
    <NearbyDirectory businesses={businesses} unavailable={unavailable} qaPreview={preview.enabled}>
      <SecondaryHero
        activeKey="nearby"
        title="قريب منك"
        Icon={MapPinIcon}
        tone="teal"
      />
    </NearbyDirectory>
  )
}
