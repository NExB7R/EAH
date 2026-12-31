import { Suspense } from 'react'
import { headers } from 'next/headers'
import styles from './home-sections.module.css'
import EmptyState from '@/components/empty-state'
import { StoreIcon } from '@/components/icons'
import { homeMetadata, buildOrganizationJsonLd, websiteJsonLd } from './home-metadata'
import { getPublicContactSettings } from '@/lib/data/site-settings'
import HomeHero from '@/components/home-hero'
import SeasonalEditionBanner from '@/components/seasonal-edition-banner'
import { resolveSeasonalEdition } from '@/lib/seasonal-edition'
import type { SeasonalEdition } from '@/lib/seasonal-edition'
import HomeDirectoryEmpty, {
  HomeQaPreviewBanner,
  HomeSectionsFallback,
} from '@/components/home-directory-empty'
import FeaturedBento from '@/components/featured-bento'
import TrendingRow from '@/components/trending-row'
import OffersStrip from '@/components/offers-strip'
import NewRow from '@/components/new-row'
import NearbyGrid from '@/components/nearby-grid'
import SuggestedSection from '@/components/suggested-section'
import ThreeWorlds from '@/components/three-worlds'
import AdPlacement from '@/components/ad-placement'
import ChipScrollHandler from '@/components/chip-scroll-handler'
import HomeScrollScene from '@/components/home-scroll-scene'
import {
  getPublishedBusinesses,
  getFeaturedBusinesses,
  getNewBusinesses,
  getTrendingBusinesses,
  getActiveOffers,
} from '@/lib/data'
import { getAdminQaPreviewData } from '@/lib/data/admin-qa-preview'
import { getPublishedBusinessCount } from '@/lib/data/businesses'
import { DEFAULT_FLAGS, getFeatureFlags } from '@/lib/features'
import { getUserSession } from '@/lib/data/user'
import { getMyBusiness } from '@/lib/data/merchant'
import { getFavoriteIds } from '@/lib/data/account'
import { getActiveAdsForSlot } from '@/lib/data/ads'
import { getAdSlots } from '@/lib/data/subscriptions'
import { fairOrder, fairOrderOffers } from '@/lib/fair-ranking'
import { isOpenNow } from '@/lib/data/businesses'
import { canPreviewQaHomepage } from '@/lib/data/published-business-pool'
import { SITE_URL } from '@/lib/site-config'
import { filterInAppOrderBusinesses } from '@/lib/search/online-orders'
import type { Business, Offer, PublicBusiness } from '@/lib/data'
import { toPublicBusiness } from '@/lib/data/public-business'

function HomeHeroSkeleton() {
  return <section className={styles.heroSkeleton} aria-hidden />
}

export const metadata = homeMetadata

export const dynamic = 'force-dynamic'

type Props = {
  searchParams: Promise<{
    type?: string
    scroll?: string
    chip?: string
    qaPreview?: string
    campaignPreview?: string
  }>
}

export default async function Home({ searchParams }: Props) {
  const params = await searchParams
  const publicContacts = await getPublicContactSettings().catch(() => null)
  const organizationData = buildOrganizationJsonLd([
    publicContacts?.facebookUrl,
    publicContacts?.instagramUrl,
    publicContacts?.telegramUrl,
    publicContacts?.tiktokUrl,
    publicContacts?.whatsappChannelUrl,
  ])
  const wantsCampaignPreview =
    params.campaignPreview === 'ramadan-2027' || params.campaignPreview === 'eid-fitr-2027'
  const previewSession =
    params.qaPreview === '1' || wantsCampaignPreview
      ? await getUserSession().catch(() => null)
      : null
  const requestHeaders = params.qaPreview === '1' ? await headers() : null
  const showQaPreview = canPreviewQaHomepage(
    params.qaPreview === '1',
    previewSession?.role ?? null,
    SITE_URL,
    requestHeaders?.get('host'),
  )
  const seasonalEdition = resolveSeasonalEdition({
    now: new Date(),
    mode: process.env.EAH_SEASONAL_EDITION ?? 'auto',
    preview: params.campaignPreview,
    role: previewSession?.role ?? null,
  })

  return (
    <main data-seasonal-edition={seasonalEdition.edition ?? undefined}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationData).replace(/</g, '\\u003c'),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd).replace(/</g, '\\u003c') }}
      />
      <ChipScrollHandler target={params.scroll} />
      <Suspense fallback={<HomeHeroSkeleton />}>
        <HomeScrollScene variant="hero">
          <PersonalizedHomeHero
            qaPreview={showQaPreview}
            seasonalEdition={seasonalEdition.edition}
          />
        </HomeScrollScene>
      </Suspense>
      {seasonalEdition.edition && (
        <SeasonalEditionBanner
          edition={seasonalEdition.edition}
          isPreview={seasonalEdition.isPreview}
          qaPreview={showQaPreview}
        />
      )}
      <Suspense fallback={<HomeSectionsFallback />}>
        <HomeSections typeFilter={params.type} qaPreviewRequested={params.qaPreview === '1'} />
      </Suspense>
    </main>
  )
}

function mergeUniqueBusinesses<T extends { id: string }>(...groups: T[][]): T[] {
  const unique = new Map<string, T>()
  for (const group of groups) {
    for (const business of group) unique.set(business.id, business)
  }
  return [...unique.values()]
}

function isWithinPromotionWindow(until: string | null): boolean {
  if (!until) return true
  const timestamp = Date.parse(until)
  return Number.isFinite(timestamp) && timestamp >= Date.now()
}

// Keep the public hero visible while optional session/business personalization resolves.
async function PersonalizedHomeHero({
  qaPreview,
  seasonalEdition,
}: {
  qaPreview: boolean
  seasonalEdition: SeasonalEdition | null
}) {
  const session = await getUserSession().catch(() => null)
  const business = session ? await getMyBusiness(session.userId).catch(() => null) : null
  return (
    <HomeHero
      isLoggedIn={!!session}
      hasBusiness={!!business}
      qaPreview={qaPreview}
      seasonalEdition={seasonalEdition}
    />
  )
}

async function HomeSections({
  typeFilter,
  qaPreviewRequested,
}: {
  typeFilter?: string
  qaPreviewRequested: boolean
}) {
  const session = await getUserSession().catch(() => null)
  const [
    allPublicRaw,
    publishedCount,
    featuredPublicRaw,
    newPublicRaw,
    trendingPublicRaw,
    publicOffers,
    flags,
    homeBanner,
    homeFeed,
    homeFooter,
    adSlotsResult,
    favoriteIds,
    qaPreview,
  ] = await Promise.all([
    getPublishedBusinesses().catch(() => []),
    getPublishedBusinessCount().catch(() => null),
    getFeaturedBusinesses().catch(() => []),
    getNewBusinesses(80).catch(() => []),
    getTrendingBusinesses(80).catch(() => []),
    getActiveOffers(30).catch(() => []),
    getFeatureFlags().catch(() => DEFAULT_FLAGS),
    getActiveAdsForSlot('home_banner').catch(() => []),
    getActiveAdsForSlot('home_feed').catch(() => []),
    getActiveAdsForSlot('home_footer').catch(() => []),
    getAdSlots(),
    session
      ? getFavoriteIds(session.userId).catch(() => new Set<string>())
      : Promise.resolve(new Set<string>()),
    getAdminQaPreviewData(qaPreviewRequested).catch(
      (): { enabled: boolean; businesses: Business[]; offers: Offer[] } => ({
        enabled: false,
        businesses: [],
        offers: [],
      }),
    ),
  ])
  const showQaPreview = qaPreview.enabled
  const qaPreviewBusinesses = qaPreview.businesses
  const qaPreviewOffers = qaPreview.offers

  const publicQaPreviewBusinesses = qaPreviewBusinesses.map(toPublicBusiness)
  const allRaw = mergeUniqueBusinesses(allPublicRaw, publicQaPreviewBusinesses)
  const featuredRaw = mergeUniqueBusinesses(
    featuredPublicRaw,
    qaPreviewBusinesses
      .filter(
        (business) => business.is_featured && isWithinPromotionWindow(business.featured_until),
      )
      .map(toPublicBusiness),
  )
  const newRaw = mergeUniqueBusinesses(
    newPublicRaw,
    qaPreviewBusinesses
      .filter((business) => business.is_new_project && isWithinPromotionWindow(business.new_until))
      .map(toPublicBusiness),
  )
  const trendingRaw = mergeUniqueBusinesses(
    trendingPublicRaw,
    qaPreviewBusinesses.filter((business) => business.velocity_score > 0).map(toPublicBusiness),
  )
  // Ad placements are optional; hide them when the inventory read is unavailable.
  const adSlots = adSlotsResult.ok ? adSlotsResult.data : []

  const rawOffers = [
    ...new Map([...publicOffers, ...qaPreviewOffers].map((offer) => [offer.id, offer])).values(),
  ]

  // ─── الفلترة ───
  const applyHomeFilter = (businesses: PublicBusiness[]) => {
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
  const isEmpty = allRaw.length === 0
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
  const homeFooterSlot = adSlots.find((slot) => slot.code === 'home_footer')

  return (
    <>
      {showQaPreview && (
        <HomeQaPreviewBanner
          businessCount={qaPreviewBusinesses.length}
          offerCount={qaPreviewOffers.length}
          canManageBusinesses={session?.role === 'super_admin'}
        />
      )}
      {allRaw.length === 0 && (
        <HomeDirectoryEmpty
          status={publishedCount === 0 ? 'empty' : 'unavailable'}
          enabledSections={{
            nearby: flags.nearby_enabled,
            featured: flags.featured_enabled,
            trending: flags.trends_enabled,
            offers: flags.offers_enabled,
            new: flags.new_enabled,
          }}
        />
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
        <HomeScrollScene variant="nearby">
          <div id="nearby">
            <NearbyGrid businesses={nearby} favoriteIds={favoriteIds} qaPreview={showQaPreview} />
          </div>
        </HomeScrollScene>
      )}
      {flags.featured_enabled && featured.length > 0 && (
        <HomeScrollScene variant="featured">
          <FeaturedBento businesses={featured} qaPreview={showQaPreview} />
        </HomeScrollScene>
      )}
      {flags.trends_enabled && trending.length >= 2 && (
        <HomeScrollScene variant="trending">
          <div id="trending">
            <TrendingRow
              businesses={trending}
              favoriteIds={favoriteIds}
              qaPreview={showQaPreview}
            />
          </div>
        </HomeScrollScene>
      )}
      {!isEmpty && homeBannerSlot && (
        <div className={styles.adPlacementWrap}>
          <AdPlacement slot={homeBannerSlot} ads={homeBanner} />
        </div>
      )}
      {flags.offers_enabled && offers.length > 0 && (
        <HomeScrollScene variant="offers">
          <div id="offers">
            <OffersStrip offers={offers} qaPreview={showQaPreview} />
          </div>
        </HomeScrollScene>
      )}
      {!isEmpty && homeFeedSlot && (
        <div className={styles.adPlacementWrap}>
          <AdPlacement slot={homeFeedSlot} ads={homeFeed} />
        </div>
      )}
      {flags.new_enabled && newOnes.length > 0 && (
        <HomeScrollScene variant="new">
          <div id="new">
            <NewRow businesses={newOnes} favoriteIds={favoriteIds} qaPreview={showQaPreview} />
          </div>
        </HomeScrollScene>
      )}
      {allRaw.length > 0 && (
        <HomeScrollScene variant="suggested">
          <div id="suggested">
            <SuggestedSection />
          </div>
        </HomeScrollScene>
      )}
      <HomeScrollScene variant="worlds">
        <ThreeWorlds />
      </HomeScrollScene>
      {!isEmpty && homeFooterSlot && (
        <div className={[styles.adPlacementWrap, styles.adPlacementFooter].join(' ')}>
          <AdPlacement slot={homeFooterSlot} ads={homeFooter} />
        </div>
      )}
    </>
  )
}
