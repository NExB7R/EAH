import type { Metadata } from 'next'
import { getNearbyBusinesses } from '@/lib/data'
import { getPublishedBusinessCount } from '@/lib/data/businesses'
import { fairOrder } from '@/lib/fair-ranking'
import { MapPinIcon } from '@/components/icons'
import SecondaryHero from '@/components/secondary-hero'
import NearbyDirectory from '@/components/nearby-directory'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'قريب منك',
  description: 'الأنشطة الأقرب لموقعك في شبين القناطر والقرى حواليها',
}

export default async function NearbyPage() {
  const [candidatesResult, countResult] = await Promise.allSettled([
    getNearbyBusinesses(undefined, 500),
    getPublishedBusinessCount(),
  ])
  const candidates = candidatesResult.status === 'fulfilled' ? candidatesResult.value : []
  const count = countResult.status === 'fulfilled' ? countResult.value : null
  const unavailable =
    candidatesResult.status === 'rejected' ||
    countResult.status === 'rejected' ||
    count === null ||
    (count > 0 && candidates.length === 0)
  const businesses = fairOrder(candidates, 'nearby', {}, { topWindow: 10, maxPerType: 3 })

  return (
    <NearbyDirectory businesses={businesses} unavailable={unavailable}>
      <SecondaryHero
        activeKey="nearby"
        title="قريب منك"
        Icon={MapPinIcon}
        tone="teal"
      />
    </NearbyDirectory>
  )
}
