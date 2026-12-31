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
import { buildBusinessJsonLd, normalizeSeoDescription } from '@/lib/seo/business-schema'
import {
  canPreviewQaHomepage,
  isQaFixtureBusinessSlug,
  shouldIncludeQaFixturesInLocalDemo,
} from '@/lib/data/published-business-pool'
import BusinessHero from '@/components/business-hero'
import BusinessActions from '@/components/business-actions'
import BusinessTabs from '@/components/business-tabs'
import QaBusinessInteractions from '@/components/qa-business-interactions'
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
    SITE_URL,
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
  const rawDescription =
    business.description?.trim() ||
    business.hook?.trim() ||
    `${business.name} — ${getBusinessTypeLabel(business)} في ${business.area ?? business.city ?? 'شبين القناطر'}`
  const description = normalizeSeoDescription(rawDescription)
  const canonical = `${SITE_URL}/businesses/${encodeURIComponent(business.slug)}`

  if (isQaPreview) {
    return {
      title: business.name,
      description: 'معاينة نشاط تجريبي — بيانات للعرض والاختبار فقط.',
      robots: { index: false, follow: false },
    }
  }

  return {
    title: business.name,
    description,
    alternates: { canonical },
    openGraph: {
      type: 'website',
      locale: 'ar_EG',
      siteName: 'EAH',
      url: canonical,
      title: business.name,
      description,
      images: [
        { url: `${canonical}/opengraph-image`, width: 1200, height: 630, alt: business.name },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: business.name,
      description,
      images: [`${canonical}/opengraph-image`],
    },
  }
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
    isQaPreview
      ? Promise.resolve([])
      : getSimilarBusinesses(business.id, business.business_type, 8),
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
  const [isOwner, isFavorite, isFollowing] =
    session && !isQaPreview
      ? await Promise.all([
          isBusinessOwner(business.id, session.userId),
          getUserActivity(business.id, session.userId, 'favorite'),
          getUserActivity(business.id, session.userId, 'follow'),
        ])
      : [false, false, false]

  const followingRootIds =
    session && comments.length > 0 ? await getMyFollowingRootIds(business.id, session.userId) : []
  const userReview =
    session && isLoggedIn && !isQaPreview ? await getUserReview(business.id, session.userId) : null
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
            // escape < → \u003c يمنع XSS لو اسم النشاط فيه </script>
            __html: JSON.stringify(buildBusinessJsonLd(business, contacts)).replace(
              /</g,
              '\\u003c',
            ),
          }}
        />
      )}
      <div className={styles.container}>
        {isQaPreview && (
          <aside className={styles.qaPreviewNotice} role="status">
            <strong>معاينة نشاط تجريبي — للعرض فقط</strong>
            <span>
              بيانات وصور وتقييمات وأرقام تجريبية. التفاعلات محاكاة داخل المتصفح فقط؛ لا يتم اتصال
              أو إرسال رسائل أو حفظ بيانات.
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
        <div className={`${styles.scene} ${styles.identityScene}`} data-eah-scene="identity">
          <BusinessHero detail={detail} isOpen={isOpen} />
        </div>

        {/* ─── Quick Actions ─── */}
        {!isQaPreview && (
          <div
            className={`${styles.scene} ${styles.quickActionsScene}`}
            data-eah-scene="quick-actions"
          >
            <div className={styles.actionsWrap}>
              <BusinessActions
                businessId={business.id}
                businessSlug={business.slug}
                businessName={business.name}
                shareUrl={SITE_URL + '/businesses/' + encodeURIComponent(business.slug)}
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
            </div>
          </div>
        )}

        {/* ─── Tabs ─── */}
        <div className={`${styles.scene} ${styles.detailsScene}`} data-eah-scene="activity-details">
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
              qaPreview={isQaPreview}
            />
          </div>
        </div>

        {isQaPreview && (
          <QaBusinessInteractions
            businessName={business.name}
            businessType={business.business_type}
            gallery={detail.media}
            coverImageUrl={business.cover_image_url}
            logoImageUrl={business.logo_url}
          />
        )}

        {/* ─── Similar ─── */}
        {seededSimilar.length > 0 && (
          <section className={`${styles.similar} ${styles.similarScene}`} data-eah-scene="similar">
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
      {!isQaPreview && (
        <FixedCta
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
        />
      )}
    </main>
  )
}
