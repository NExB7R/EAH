import { Suspense } from 'react'
import EmptyState from '@/components/empty-state'
import { AlertIcon, StoreIcon } from '@/components/icons'
import { homeMetadata, organizationJsonLd, websiteJsonLd } from './home-metadata'
import HomeHero from '@/components/home-hero'
import FeaturedBento from '@/components/featured-bento'
import TrendingRow from '@/components/trending-row'
import OffersStrip from '@/components/offers-strip'
import NewRow from '@/components/new-row'
import NearbyGrid from '@/components/nearby-grid'
import SuggestedSection from '@/components/suggested-section'
import ThreeWorlds from '@/components/three-worlds'
import AdPlacement from '@/components/ad-placement'
import ChipScrollHandler from '@/components/chip-scroll-handler'
import {
  getPublishedBusinesses,
  getFeaturedBusinesses,
  getNewBusinesses,
  getTrendingBusinesses,
  getActiveOffers,
} from '@/lib/data'
import { getPublishedBusinessCount } from '@/lib/data/businesses'
import { getFeatureFlags } from '@/lib/features'
import { getUserSession } from '@/lib/data/user'
import { getMyBusiness } from '@/lib/data/merchant'
import { getFavoriteIds } from '@/lib/data/account'
import { getActiveAdsForSlot } from '@/lib/data/ads'
import { getAdSlots } from '@/lib/data/subscriptions'
import { fairOrder, fairOrderOffers } from '@/lib/fair-ranking'
import { isOpenNow } from '@/lib/data/businesses'
import { filterInAppOrderBusinesses } from '@/lib/search/online-orders'
import type { Business } from '@/lib/data'

export const metadata = homeMetadata

export const dynamic = 'force-dynamic'

type Props = {
  searchParams: Promise<{ type?: string; scroll?: string; chip?: string }>
}

export default async function Home({ searchParams }: Props) {
  const params = await searchParams

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationJsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd).replace(/</g, '\\u003c') }}
      />
      <ChipScrollHandler target={params.scroll} />
      <Suspense fallback={<HomeHero isLoggedIn={false} hasBusiness={false} />}>
        <PersonalizedHomeHero />
      </Suspense>
      <Suspense fallback={null}>
        <HomeSections typeFilter={params.type} />
      </Suspense>
    </main>
  )
}

// Keep the public hero visible while optional session/business personalization resolves.
async function PersonalizedHomeHero() {
  const session = await getUserSession()
  const business = session ? await getMyBusiness(session.userId) : null
  return <HomeHero isLoggedIn={!!session} hasBusiness={!!business} />
}

async function HomeSections({ typeFilter }: { typeFilter?: string }) {
  const session = await getUserSession()
  const [
    allRaw,
    publishedCount,
    featuredRaw,
    newRaw,
    trendingRaw,
    rawOffers,
    flags,
    homeBanner,
    homeFeed,
    homeFooter,
    adSlots,
    favoriteIds,
  ] = await Promise.all([
    getPublishedBusinesses(),
    getPublishedBusinessCount(),
    getFeaturedBusinesses(),
    getNewBusinesses(80),
    getTrendingBusinesses(80),
    getActiveOffers(30),
    getFeatureFlags(),
    getActiveAdsForSlot('home_banner', 1),
    getActiveAdsForSlot('home_feed', 1),
    getActiveAdsForSlot('home_footer', 1),
    getAdSlots(),
    session ? getFavoriteIds(session.userId) : Promise.resolve(new Set<string>()),
  ])

  // ─── الفلترة ───
  const applyHomeFilter = (businesses: Business[]) => {
    if (typeFilter === 'open') {
      return businesses.filter((b) => isOpenNow(b.working_hours))
    }
    if (typeFilter === 'online') {
      return filterInAppOrderBusinesses(businesses)
    }
    if (typeFilter && typeFilter !== 'all') {
      return businesses.filter((b) => b.business_type === typeFilter)
    }
    return businesses
  }
  const all = applyHomeFilter(allRaw)

  const offers = fairOrderOffers(rawOffers, 8)

  const featured = fairOrder(
    applyHomeFilter(featuredRaw),
    'featured',
    {},
    { topWindow: 8, maxPerType: 2 },
  )

  // Use the global trend-scored candidate pool, not only the first 100 general listings.
  const trending = fairOrder(
    applyHomeFilter(trendingRaw),
    'trending',
    {},
    {
      topWindow: 8,
      maxPerType: 2,
    },
  )

  const newOnes = fairOrder(applyHomeFilter(newRaw), 'new', {}, { topWindow: 8, maxPerType: 2 })

  // NearbyGrid applies the visitor's location when permission is granted;
  // without location access it keeps the existing Shibin El-Qanater fallback.
  const nearby = fairOrder(all, 'nearby', {}, { topWindow: 8, maxPerType: 2 })

  const homeBannerSlot = adSlots.find((slot) => slot.code === 'home_banner')
  const homeFeedSlot = adSlots.find((slot) => slot.code === 'home_feed')
  const homeFooterSlot = adSlots.find((slot) => slot.code === 'home_footer') ?? {
    id: 'planned-home-footer',
    code: 'home_footer',
    name_ar: 'إعلان قبل الفوتر',
    description: 'مساحة رئيسية محجوزة قبل نهاية الصفحة، في انتظار تفعيلها من إدارة المنصة.',
  }

  return (
    <>
      {allRaw.length === 0 && publishedCount === 0 && (
        <section style={{ maxWidth: 900, margin: '0 auto', padding: '32px 20px' }}>
          <EmptyState
            Icon={StoreIcon}
            title="لسه مفيش أنشطة عامة جاهزة للعرض"
            description="بنجهّز دليل الأنشطة في شبين القناطر والقرى. الأنشطة هتظهر هنا بعد استكمال بياناتها ومراجعتها؛ سجلات الاختبار لا تظهر للزوار."
            ctaHref="/merchant/apply"
            ctaLabel="سجّل نشاطك على EAH"
            secondaryCtaHref="/help"
            secondaryCtaLabel="اعرف إزاي المنصة بتشتغل"
            variant="info"
          />
        </section>
      )}
      {allRaw.length === 0 && publishedCount !== 0 && (
        <section style={{ maxWidth: 900, margin: '0 auto', padding: '32px 20px' }}>
          <EmptyState
            Icon={AlertIcon}
            title="تعذّر تحميل الأنشطة دلوقتي"
            description="فيه مشكلة مؤقتة في جلب دليل الأنشطة. افتح صفحة الاكتشاف أو جرّب تاني بعد شوية."
            ctaHref="/explore"
            ctaLabel="افتح صفحة الاكتشاف"
            secondaryCtaHref="/help"
            secondaryCtaLabel="مركز المساعدة"
            variant="warning"
          />
        </section>
      )}
      {allRaw.length > 0 && all.length === 0 && typeFilter && typeFilter !== 'all' && (
        <section style={{ maxWidth: 900, margin: '0 auto', padding: '24px 20px' }}>
          <EmptyState
            Icon={StoreIcon}
            title="مفيش أنشطة مطابقة للاختيار ده حاليًا"
            description="جرّب تصنيفًا آخر أو اعرض كل الأنشطة المتاحة."
            ctaHref="/"
            ctaLabel="اعرض كل الأنشطة"
            secondaryCtaHref="/explore"
            secondaryCtaLabel="افتح البحث والفلاتر"
            variant="default"
          />
        </section>
      )}
      {flags.nearby_enabled && nearby.length > 0 && (
        <div id="nearby">
          <NearbyGrid businesses={nearby} favoriteIds={favoriteIds} />
        </div>
      )}
      {flags.featured_enabled && featured.length > 0 && (
        <FeaturedBento businesses={featured} />
      )}
      {flags.trends_enabled && trending.length >= 2 && (
        <div id="trending">
          <TrendingRow businesses={trending} favoriteIds={favoriteIds} />
        </div>
      )}
      {homeBannerSlot && (
        <div style={{ maxWidth: 1240, margin: '0 auto', padding: '0 20px' }}>
          <AdPlacement slot={homeBannerSlot} ads={homeBanner} />
        </div>
      )}
      {flags.offers_enabled && offers.length > 0 && (
        <div id="offers">
          <OffersStrip offers={offers} />
        </div>
      )}
      {homeFeedSlot && (
        <div style={{ maxWidth: 1240, margin: '0 auto', padding: '0 20px' }}>
          <AdPlacement slot={homeFeedSlot} ads={homeFeed} />
        </div>
      )}
      {flags.new_enabled && newOnes.length > 0 && (
        <div id="new">
          <NewRow businesses={newOnes} favoriteIds={favoriteIds} />
        </div>
      )}
      <div id="suggested">
        <SuggestedSection />
      </div>
      <ThreeWorlds />
      {homeFooterSlot && (
        <div style={{ maxWidth: 1240, margin: '0 auto', padding: '0 20px 18px' }}>
          <AdPlacement
            slot={homeFooterSlot}
            ads={homeFooter}
            isConfigured={adSlots.some((slot) => slot.code === 'home_footer')}
          />
        </div>
      )}
    </>
  )
}
