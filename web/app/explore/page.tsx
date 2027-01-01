import type { Metadata } from 'next'
import { Suspense } from 'react'
import AdSlot from '@/components/ad-slot'
import { getActiveAdsForSlot } from '@/lib/data/ads'
import Link from 'next/link'
import ExploreSearch from '@/components/explore-search'
import ExploreFilters from '@/components/explore-filters'
import SecondaryHero from '@/components/secondary-hero'
import ExploreOpening from '@/components/explore-opening'
import LoadMoreGrid from '@/components/load-more'
import { TargetIcon } from '@/components/icons'
import { getPublishedBusinesses, getPublishedBusinessCount } from '@/lib/data/businesses'
import { getAdminQaPreviewData, mergeQaPreviewById } from '@/lib/data/admin-qa-preview'
import { smartSearch } from '@/lib/search'
import { parseFilters, applyFilters, resolveResultSort } from '@/lib/search/filters'
import { getActiveAreas } from '@/lib/data/areas'
import { getIndexableAreaDirectories, PHASE_ONE_LOCAL_SEO_AREAS } from '@/lib/seo/area-directory'
import { getUserSession } from '@/lib/data/user'
import { searchCustomerByPhoneAction } from '@/lib/actions/phone-search'
import { PhoneResultCard } from '@/components/explore/phone-result-card'
import type { PhoneSearchResult } from '@/lib/types/phone-search'
import styles from './explore.module.css'
import { isExploreCatalogueUnavailable } from '@/lib/search/explore-state'
import { SITE_URL } from '@/lib/site-config'
import { toPublicBusiness } from '@/lib/data/public-business'
import { isPublicSearchIndexingEnabled } from '@/lib/seo/public-indexing'

export const dynamic = 'force-dynamic'

type SearchParams = {
  q?: string
  type?: string
  customType?: string
  area?: string
  open?: string
  online?: string
  offers?: string
  new?: string
  rating?: string
  distance?: string
  lat?: string
  lng?: string
  sort?: string
  verified?: string
  suggest?: string
  qaPreview?: string
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}): Promise<Metadata> {
  const params = await searchParams
  const hasQueryState = Object.keys(params).length > 0
  const count = await getPublishedBusinessCount()
  const indexable = isPublicSearchIndexingEnabled() && !hasQueryState && count !== null && count > 0

  return {
    title: 'اكتشف',
    description: 'اكتشف الأنشطة والخدمات المحلية في شبين القناطر والقرى القريبة.',
    alternates: { canonical: `${SITE_URL}/explore` },
    robots: { index: indexable, follow: true },
  }
}

const TYPE_TITLES: Record<string, string> = {
  restaurant: 'مطاعم',
  pharmacy: 'صيدليات',

  delivery_office: 'توصيل',
  misc: 'أنشطة أخرى',
}

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const preview = await getAdminQaPreviewData(params.qaPreview === '1')
  const q = params.q?.trim() ?? ''
  const customType = params.customType ?? ''
  const customTypeLabel = customType.trim().replace(/\s+/g, ' ')
  const suggest = params.suggest === '1'
  const hasSearchOrFilterState = Object.keys(params).length > 0
  const filters = parseFilters(params as Record<string, string | undefined>)
  const resultSort = resolveResultSort(Boolean(q), params.sort, filters)
  const hasCategoryContext = Boolean(customType || filters.types.length === 1)

  // Use an independent exact count to distinguish a genuinely empty catalogue
  // from a failed list read. Keep custom-type counts scoped to approved activities.
  const [
    allBusinessesResult,
    allCountResult,
    customBusinessesResult,
    customCountResult,
    activeAreasResult,
    categoryAdsResult,
  ] = await Promise.allSettled([
    getPublishedBusinesses(500),
    getPublishedBusinessCount(),
    customType ? getPublishedBusinesses(500, customType) : Promise.resolve(null),
    customType
      ? getPublishedBusinessCount({ approvedCustomType: customType })
      : Promise.resolve(null),
    getActiveAreas(),
    hasCategoryContext ? getActiveAdsForSlot('category_banner') : Promise.resolve([]),
  ])

  const publicBusinesses =
    allBusinessesResult.status === 'fulfilled' ? allBusinessesResult.value : []
  const publicPreviewBusinesses = preview.businesses.map(toPublicBusiness)
  const allBusinesses = mergeQaPreviewById(publicBusinesses, publicPreviewBusinesses)
  const allCount = allCountResult.status === 'fulfilled' ? allCountResult.value : null
  const publicCustomTypeBusinesses =
    customBusinessesResult.status === 'fulfilled' ? customBusinessesResult.value : null
  const customTypeQaBusinesses = publicPreviewBusinesses.filter(
    (business) =>
      business.business_type === 'misc' &&
      business.business_type_status === 'approved' &&
      business.custom_business_type?.trim().normalize('NFKC').toLocaleLowerCase('ar') ===
        customTypeLabel.normalize('NFKC').toLocaleLowerCase('ar'),
  )
  const customTypeBusinesses = customType
    ? mergeQaPreviewById(publicCustomTypeBusinesses ?? [], customTypeQaBusinesses)
    : null
  const customTypeCount = customCountResult.status === 'fulfilled' ? customCountResult.value : null
  const activeAreas = activeAreasResult.status === 'fulfilled' ? activeAreasResult.value : []
  const indexableAreas = getIndexableAreaDirectories(activeAreas, PHASE_ONE_LOCAL_SEO_AREAS)
  const categoryAds = categoryAdsResult.status === 'fulfilled' ? categoryAdsResult.value : []

  const selectedBusinesses = customType ? (customTypeBusinesses ?? []) : allBusinesses
  const selectedCount = customType ? customTypeCount : allCount
  const catalogueUnavailable = isExploreCatalogueUnavailable({
    allCount,
    allLength: allBusinesses.length,
    selectedCount,
    selectedLength: selectedBusinesses.length,
    allListFailed: allBusinessesResult.status === 'rejected',
    selectedListFailed: customType
      ? customBusinessesResult.status === 'rejected'
      : allBusinessesResult.status === 'rejected',
  })

  let businesses = [...selectedBusinesses]

  if (q) {
    businesses = smartSearch(businesses, q, 500).map((r) => r.business)
    businesses = applyFilters(businesses, { ...filters, sort: resultSort })
  } else {
    businesses = applyFilters(businesses, filters)
  }

  // Phone search — only for authenticated users + 11-digit query
  let phoneResult: PhoneSearchResult | null = null
  const digitsOnly = q.replace(/\D/g, '')
  const isPhoneQuery = /^0\d{10,13}$/.test(digitsOnly) && digitsOnly.length >= 11
  if (isPhoneQuery && !preview.enabled) {
    try {
      const session = await getUserSession()
      if (session) {
        phoneResult = await searchCustomerByPhoneAction(digitsOnly)
      }
    } catch (error) {
      console.error(
        '[explore] optional phone lookup unavailable:',
        error instanceof Error ? error.message : 'unknown error',
      )
    }
  }

  // العنوان
  let title = 'اكتشف'
  if (suggest && !q) {
    title = 'ترشيحات ليك'
  } else if (q) {
    title = 'نتائج البحث'
  } else if (customType) {
    title = customTypeLabel
  } else if (filters.types.length === 1) {
    title = TYPE_TITLES[filters.types[0]!] ?? 'اكتشف'
  } else if (filters.userLocation) {
    title = 'قريب منك'
  }

  const totalCount = businesses.length

  // Counts لكل فلتر (من المجموعة الكاملة قبل الفلترة — عشان يعرض "المتاح دلوقتي")
  const counts = {
    types: {
      restaurant: allBusinesses.filter((b) => b.business_type === 'restaurant').length,
      pharmacy: allBusinesses.filter((b) => b.business_type === 'pharmacy').length,

      delivery_office: allBusinesses.filter((b) => b.business_type === 'delivery_office').length,
      misc: allBusinesses.filter((b) => b.business_type === 'misc').length,
    },
    verified: allBusinesses.filter((b) => b.is_verified).length,
  }

  return (
    <main className={styles.page}>
      <SecondaryHero activeKey="discover" showNav />

      <div className={styles.content}>
        <ExploreOpening
          contextLabel={title}
          resultCount={catalogueUnavailable ? null : totalCount}
          query={q}
        >
          <div className={styles.searchWrap}>
            <ExploreSearch initialQuery={q} />
          </div>

          <Suspense
            fallback={
              <div
                className={styles.filtersFallback}
                role="status"
                aria-live="polite"
                aria-busy="true"
              >
                <span className={styles.filterFallbackPill} aria-hidden="true" />
                <span className={styles.filterFallbackPill} aria-hidden="true" />
                <span className={styles.filterFallbackPill} aria-hidden="true" />
                <span className={styles.filterFallbackLabel}>بنجهز أدوات الفلترة...</span>
              </div>
            }
          >
            <ExploreFilters
              area={filters.area}
              counts={counts}
              activeAreas={activeAreas}
              sort={resultSort}
              hasQuery={Boolean(q)}
            />
          </Suspense>
        </ExploreOpening>

        {!hasSearchOrFilterState && !preview.enabled && indexableAreas.length > 0 && (
          <section className={styles.areaDirectory} aria-labelledby="area-directory-title">
            <div className={styles.areaDirectoryHeader}>
              <h2 id="area-directory-title" className={styles.areaDirectoryTitle}>
                دليل الأنشطة حسب المنطقة
              </h2>
              <p className={styles.areaDirectoryIntro}>
                اختار منطقتك وشوف الأنشطة والخدمات المنشورة والمتاحة فيها.
              </p>
            </div>
            <ul className={styles.areaDirectoryList}>
              {indexableAreas.map(({ area, count }) => (
                <li key={area}>
                  <Link
                    href={`/areas/${encodeURIComponent(area)}`}
                    className={styles.areaDirectoryLink}
                  >
                    <span>{area}</span>
                    <span className={styles.areaDirectoryCount}>{count} أنشطة</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className={styles.resultsScene}>
          {phoneResult && phoneResult.ok && phoneResult.found && (
            <PhoneResultCard result={phoneResult} />
          )}

          {hasCategoryContext && categoryAds.length > 0 && businesses.length > 0 && (
            <div className={styles.categoryAdWrap}>
              <AdSlot ads={categoryAds} variant="banner" />
            </div>
          )}

          {catalogueUnavailable ? (
            <div className={styles.empty} role="alert">
              <div className={styles.emptyIcon}>
                <TargetIcon size={44} />
              </div>
              <h2 className={styles.emptyTitle}>تعذّر تحميل الدليل</h2>
              <p className={styles.emptyText}>
                حصلت مشكلة مؤقتة أثناء تحميل الأنشطة. لم نعتبر الدليل فارغًا؛ جرّب إعادة التحميل أو
                تواصل مع مركز المساعدة.
              </p>
              <Link href="/help" className={styles.emptyBtn}>
                مركز المساعدة
              </Link>
            </div>
          ) : businesses.length > 0 ? (
            <LoadMoreGrid
              businesses={businesses}
              tone="purple"
              pageSize={10}
              qaPreview={preview.enabled}
            />
          ) : (
            <div className={styles.empty}>
              <div className={styles.emptyIcon}>
                <TargetIcon size={44} />
              </div>
              <h2 className={styles.emptyTitle}>مفيش نتائج</h2>
              <p className={styles.emptyText}>
                جرب فلتر تاني، أو شيل بعض الفلاتر — يمكن لقينا حاجة أحسن.
              </p>
              <Link href="/explore" className={styles.emptyBtn}>
                اكتشف كل حاجة
              </Link>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
