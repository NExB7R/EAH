import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { headers } from 'next/headers'
import {
  getBusinessDetail,
  getAdminQaPreviewBusinessDetail,
  isBusinessOwner,
  getBusinessReviews,
  getSimilarBusinesses,
  getUserReview,
  hasDeliveredOrderForReview,
  getUserActivity,
  computeReviewStats,
  getBusinessOffers,
} from '@/lib/data/business-detail'
import { getBusinessTypeLabel } from '@/lib/business-type-label'
import { seededShuffle } from '@/lib/utils/seeded-shuffle'
import { shouldRenderFixedBusinessCta } from '@/lib/utils/business-cta'
import BusinessNotice from '@/components/business-notice'
import { getFeatureFlags } from '@/lib/features'
import type { BusinessDetail } from '@/lib/data/business-detail'
import { getUserSession } from '@/lib/data/user'
import { getComments, getMyFollowingRootIds } from '@/lib/data/comments'
import { SITE_URL } from '@/lib/site-config'
import {
  canPreviewQaHomepage,
  isQaFixtureBusinessSlug,
  shouldIncludeQaFixturesInLocalDemo,
} from '@/lib/data/published-business-pool'
import BusinessHero from '@/components/business-hero'
import BusinessActions from '@/components/business-actions'
import BusinessTabs from '@/components/business-tabs'
import BusinessCache from '@/components/business-cache'
import FixedCta from '@/components/fixed-cta'
import BusinessCard from '@/components/business-card'
import { CrownGoldIcon, ArrowLeftIcon } from '@/components/icons'
import styles from './business.module.css'

export const dynamic = 'force-dynamic'

async function isAuthorizedQaPreview(
  slug: string,
  requested: boolean,
  role: string | null | undefined,
): Promise<boolean> {
  if (!isQaFixtureBusinessSlug(slug)) return false
  const requestHeaders = await headers()
  return canPreviewQaHomepage(
    requested || shouldIncludeQaFixturesInLocalDemo(),
    role,
    process.env.NEXT_PUBLIC_SITE_URL,
    requestHeaders.get('host'),
  )
}

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ review?: string | string[]; qaPreview?: string }>
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ slug }, { qaPreview }, session] = await Promise.all([
    params,
    searchParams,
    getUserSession().catch(() => null),
  ])
  const isQaPreview = await isAuthorizedQaPreview(slug, qaPreview === '1', session?.role ?? null)
  const detail = isQaPreview
    ? await getAdminQaPreviewBusinessDetail(slug, true)
    : await getBusinessDetail(slug)

  if (!detail) {
    return { title: 'مش موجود', robots: { index: false, follow: false } }
  }

  const { business } = detail
  return {
    title: business.name,
    description:
      business.description ??
      business.hook ??
      `${business.name} — ${getBusinessTypeLabel(business)} في ${business.area ?? 'شبين القناطر'}`,
    ...(isQaPreview ? { robots: { index: false, follow: false } } : {}),
  }
}

// ═══════════════════════════════════════════════════════════
// JSON-LD Schema (LocalBusiness) — لـ SEO
// ═══════════════════════════════════════════════════════════

function buildJsonLd(
  business: BusinessDetail['business'],
  contacts: BusinessDetail['contacts'],
) {
  const url = `${SITE_URL}/businesses/${business.slug}`

  const sameAs: string[] = []
  for (const c of contacts) {
    if (c.method_type === 'facebook' || c.method_type === 'instagram') sameAs.push(c.value)
  }

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': url,
    name: business.name,
    url,
    description: business.description ?? business.hook ?? undefined,
    image: business.cover_image_url ?? undefined,
    address: {
      '@type': 'PostalAddress',
      addressLocality: business.area ?? 'شبين القناطر',
      addressRegion: 'القليوبية',
      addressCountry: 'EG',
      streetAddress: business.address_text ?? undefined,
    },
  }

  if (sameAs.length > 0) schema.sameAs = sameAs

  if (business.location) {
    schema.geo = {
      '@type': 'GeoCoordinates',
      latitude: business.location.lat,
      longitude: business.location.lng,
    }
  }

  if (business.rating_count > 0) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: business.rating_avg,
      reviewCount: business.rating_count,
      bestRating: 5,
      worstRating: 1,
    }
  }

  const hours = business.working_hours
  if (hours && typeof hours === 'object') {
    const dayMap: Record<string, string> = {
      sun: 'Sunday',
      mon: 'Monday',
      tue: 'Tuesday',
      wed: 'Wednesday',
      thu: 'Thursday',
      fri: 'Friday',
      sat: 'Saturday',
    }
    const spec: Record<string, unknown>[] = []
    for (const [day, h] of Object.entries(hours)) {
      if (!h || typeof h !== 'object') continue
      const dayObj = h as { open?: string; close?: string }
      if (!dayObj.open || !dayObj.close) continue
      spec.push({
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: `https://schema.org/${dayMap[day] ?? 'Monday'}`,
        opens: dayObj.open,
        closes: dayObj.close,
      })
    }
    if (spec.length > 0) schema.openingHoursSpecification = spec
  }

  return schema
}

export default async function BusinessPage({ params, searchParams }: Props) {
  const [{ slug }, { review: reviewQuery, qaPreview }, session] = await Promise.all([
    params,
    searchParams,
    getUserSession(),
  ])
  const isQaPreview = await isAuthorizedQaPreview(slug, qaPreview === '1', session?.role ?? null)
  const shouldOpenReviews = reviewQuery === '1' && !isQaPreview

  const detail = isQaPreview
    ? await getAdminQaPreviewBusinessDetail(slug, true)
    : await getBusinessDetail(slug)
  if (!detail) notFound()

  const { business, contacts } = detail

  const [reviews, similar, flags, offers, comments] = await Promise.all([
    isQaPreview ? Promise.resolve([]) : getBusinessReviews(business.id, 50),
    isQaPreview ? Promise.resolve([]) : getSimilarBusinesses(business.id, business.business_type, 8),
    getFeatureFlags(),
    isQaPreview ? Promise.resolve([]) : getBusinessOffers(business.id, 6),
    isQaPreview ? Promise.resolve([]) : getComments(business.id),
  ])

  const computedReviewStats = computeReviewStats(reviews)
  const reviewStats = {
    ...computedReviewStats,
    count: business.rating_count,
    avg: business.rating_avg,
  }
  const isLoggedIn = Boolean(session) && !isQaPreview
  const [isOwner, isFavorite, isFollowing] = session && !isQaPreview
    ? await Promise.all([
        isBusinessOwner(business.id, session.userId),
        getUserActivity(business.id, session.userId, 'favorite'),
        getUserActivity(business.id, session.userId, 'follow'),
      ])
    : [false, false, false]

  const followingRootIds =
    session && comments.length > 0 ? await getMyFollowingRootIds(business.id, session.userId) : []
  const userReview = session && isLoggedIn && !isQaPreview
    ? await getUserReview(business.id, session.userId)
    : null
  const hasReviewed = !!userReview
  const canReview =
    session && !isOwner && !isQaPreview
      ? await hasDeliveredOrderForReview(business.id, session.userId)
      : false

  // Deterministic Fisher–Yates: choose four from the full similar-business pool.
  const seededSimilar = seededShuffle(similar, business.id).slice(0, 4)

  const isOpen = business.is_open
  const ordersEnabled = !isQaPreview && flags.orders_enabled && business.accepts_orders
  const hasFixedCta = shouldRenderFixedBusinessCta({
    isOwner,
    ordersEnabled,
    contactOptions: detail.contactOptions,
  })

  const menuImages = detail.menu.map((m) => m.storage_path)
  const offersList = offers.map((o) => ({ title: o.title, image: o.image_url }))

  return (
    <main className={`${styles.page} ${hasFixedCta ? styles.withFixedCta : ''}`}>
            {!isQaPreview && <BusinessCache slug={business.slug} detail={detail} />}
      {!isQaPreview && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            // escape < → \\u003c يمنع XSS لو اسم النشاط فيه </script>
            __html: JSON.stringify(buildJsonLd(business, contacts)).replace(/</g, '\\\\u003c'),
          }}
        />
      )}
      <div className={styles.container}>
        {isQaPreview && (
          <aside className={styles.qaPreviewNotice} role="status">
            <strong>معاينة نشاط تجريبي — للعرض فقط</strong>
            <span>
              التقييمات والتعليقات والطلبات والتواصل الخارجي معطّلة هنا. هذه البيانات لا تمثل نشاطًا حقيقيًا.
            </span>
            <Link href="/?qaPreview=1">العودة إلى معاينة الأنشطة</Link>
          </aside>
        )}
        {/* ─── Owner Banner ─── */}
        {isOwner && (
          <div className={styles.ownerBanner}>
            <span className={styles.ownerLabel}>النشاط ده مرتبط بحسابك</span>
            <Link href="/merchant/business" className={styles.ownerLink}>
              <span>إدارة النشاط</span>
              <ArrowLeftIcon size={14} />
            </Link>
            <Link href="/merchant" className={styles.ownerLinkGhost}>
              <span>لوحة التحكم</span>
            </Link>
          </div>
        )}

        {/* ─── Notice Banner ─── */}
        {detail.notice && <BusinessNotice notice={detail.notice} />}

        {/* ─── Hero ─── */}
        <BusinessHero detail={detail} isOpen={isOpen} />

        {/* ─── Quick Actions ─── */}
        {!isQaPreview && <div className={styles.actionsWrap}>
          <BusinessActions
            businessId={business.id}
            businessSlug={business.slug}
            businessName={business.name}
            isLoggedIn={!!session}
            ownerUserId={session?.userId ?? null}
            isOpen={isOpen}
            contactOptions={detail.contactOptions}
            ordersEnabled={ordersEnabled}
            isFavorite={isFavorite}
            isFollowing={isFollowing}
            menuImages={menuImages}
            offers={offersList}
          />
        </div>}

        {/* ─── Tabs ─── */}
        <div className={styles.tabsWrap}>
          <BusinessTabs
            key={`${business.id}:${flags.reviews_enabled && shouldOpenReviews ? 'reviews' : 'info'}`}
            initialTab={flags.reviews_enabled && shouldOpenReviews ? 'reviews' : 'info'}
            canReview={canReview && !isQaPreview}
            detail={detail}
            reviews={reviews}
            reviewStats={reviewStats}
            isLoggedIn={isLoggedIn}
            hasReviewed={hasReviewed}
            isOwner={isOwner}
            reviewsEnabled={flags.reviews_enabled && !isQaPreview}
            comments={isQaPreview ? [] : comments}
            currentUserId={isQaPreview ? null : (session?.userId ?? null)}
            followingRootIds={followingRootIds}
            offers={offers}
          />
        </div>

        {/* ─── Similar ─── */}
        {seededSimilar.length > 0 && (
          <section className={styles.similar}>
            <header className={styles.similarHeader}>
              <div className={styles.similarTitleWrap}>
                <span className={styles.similarIcon}>
                  <CrownGoldIcon size={18} />
                </span>
                <h2 className={styles.similarTitle}>
                  {getBusinessTypeLabel(business)} تانية قريبة
                </h2>
              </div>
            </header>

            <div className={styles.similarGrid}>
              {seededSimilar.map((b) => (
                <BusinessCard key={b.id} business={b} tone="purple" />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* ─── Fixed CTA (Mobile) ─── */}
      {!isQaPreview && <FixedCta
        businessId={business.id}
        businessSlug={business.slug}
        businessName={business.name}
        contactOptions={detail.contactOptions}
        isLoggedIn={!!session}
        isOpen={isOpen}
        ordersEnabled={ordersEnabled}
        defaultName={session?.displayName ?? ''}
        menuImages={menuImages}
        offers={offersList}
        isOwner={isOwner}
      />}
    </main>
  )
}
