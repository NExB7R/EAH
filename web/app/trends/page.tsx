import type { Metadata } from 'next'
import { getTrendingBusinesses } from '@/lib/data'
import { getPublishedBusinessCount } from '@/lib/data/businesses'
import { isCatalogueReadUnavailable } from '@/lib/data/catalogue-availability'
import { fairOrder } from '@/lib/fair-ranking'
import { TrendingUpIcon } from '@/components/icons'
import SectionLayout from '@/components/section-layout'
import AdSlot from '@/components/ad-slot'
import { getActiveAdsForSlot } from '@/lib/data/ads'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'الترند',
  description: 'الأنشطة الأكثر تفاعلاً في شبين القناطر والقرى حواليها',
}

export default async function TrendsPage() {
  const [trendingResult, countResult, adsResult] = await Promise.allSettled([
    getTrendingBusinesses(200),
    getPublishedBusinessCount(),
    getActiveAdsForSlot('trend_pin', 1),
  ])
  const raw = trendingResult.status === 'fulfilled' ? trendingResult.value : []
  const count = countResult.status === 'fulfilled' ? countResult.value : null
  const ads = adsResult.status === 'fulfilled' ? adsResult.value : []
  const businesses = fairOrder(raw, 'trending', {}, { topWindow: 10, maxPerType: 3 })
  const unavailable = isCatalogueReadUnavailable({
    listFailed: trendingResult.status === 'rejected',
    listLength: raw.length,
    count,
  })

  return (
    <>
      {ads.length > 0 && (
        <div style={{ maxWidth: 1240, margin: '24px auto 0', padding: '0 20px' }}>
          <AdSlot ads={ads} variant="banner" />
        </div>
      )}
      <SectionLayout
        activeKey="trends"
        title="الترند"
        Icon={TrendingUpIcon}
        tone="orange"
        businesses={businesses}
        unavailable={unavailable}
        emptyTitle="لسه مفيش نشاط ترند للعرض"
        emptyDescription="هنعرض الأنشطة الأكثر تفاعلًا بمجرد توفر نشاط منشور وبيانات تفاعل حقيقية."
      />
    </>
  )
}
