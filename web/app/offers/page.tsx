import type { Metadata } from 'next'
import Link from 'next/link'
import { getActiveOffers } from '@/lib/data'
import { getActiveOfferCount } from '@/lib/data/businesses'
import { isCatalogueReadUnavailable } from '@/lib/data/catalogue-availability'
import { fairOrderOffers } from '@/lib/fair-ranking'
import { GiftIcon, TargetIcon } from '@/components/icons'
import SecondaryHero from '@/components/secondary-hero'
import { OfferCard } from '@/components/offers-strip'
import { getAdminQaPreviewData, mergeQaPreviewById } from '@/lib/data/admin-qa-preview'
import styles from './offers-page.module.css'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'العروض',
  description: 'أحدث العروض في شبين القناطر والقرى حواليها',
}

export default async function OffersPage({
  searchParams,
}: {
  searchParams: Promise<{ qaPreview?: string }>
}) {
  const params = await searchParams
  const preview = await getAdminQaPreviewData(params.qaPreview === '1')
  const [offersResult, countResult] = await Promise.allSettled([
    getActiveOffers(500),
    getActiveOfferCount(),
  ])
  const publicOffers = offersResult.status === 'fulfilled' ? offersResult.value : []
  const all = mergeQaPreviewById(publicOffers, preview.offers)
  const count = countResult.status === 'fulfilled' ? countResult.value : null
  const unavailable = isCatalogueReadUnavailable({
    listFailed: offersResult.status === 'rejected',
    listLength: all.length,
    count,
  })
  const offers = fairOrderOffers(all, all.length)

  return (
    <main className={styles.page}>
      <SecondaryHero
        activeKey="offers"
        title="العروض"
        Icon={GiftIcon}
        tone="purple"
        count={offers.length}
        countLabel="عرض"
      />

      <div className={styles.content}>
        {unavailable ? (
          <div className={styles.empty} role="alert">
            <span className={styles.emptyIcon} aria-hidden>
              <TargetIcon size={38} />
            </span>
            <h2 className={styles.emptyTitle}>تعذّر تحميل العروض</h2>
            <p className={styles.emptyText}>
              حصلت مشكلة مؤقتة أثناء تحميل العروض. جرّب تاني أو راجع مركز المساعدة.
            </p>
            <Link href="/help" className={styles.emptyLink}>
              مركز المساعدة
            </Link>
          </div>
        ) : offers.length > 0 ? (
          <div className={styles.grid}>
            {offers.map((offer) => (
              <OfferCard key={offer.id} offer={offer} layout="grid" qaPreview={preview.enabled} />
            ))}
          </div>
        ) : (
          <div className={styles.empty}>
            <span className={styles.emptyIcon} aria-hidden>
              <TargetIcon size={38} />
            </span>
            <h2 className={styles.emptyTitle}>لسه مفيش عروض متاحة</h2>
            <p className={styles.emptyText}>
              تابع الأنشطة القريبة منك، والعروض المعتمدة هتظهر هنا أول ما تبدأ مواعيدها.
            </p>
            <Link href="/explore" className={styles.emptyLink}>
              اكتشف الأنشطة
            </Link>
          </div>
        )}
      </div>
    </main>
  )
}
