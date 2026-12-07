import type { Metadata } from 'next'
import Link from 'next/link'
import { getFeaturedBusinesses } from '@/lib/data'
import { getPublishedBusinessCount } from '@/lib/data/businesses'
import { getAdminQaPreviewData, mergeQaPreviewById } from '@/lib/data/admin-qa-preview'
import { isCatalogueReadUnavailable } from '@/lib/data/catalogue-availability'
import { CrownGoldIcon, TargetIcon } from '@/components/icons'
import SecondaryHero from '@/components/secondary-hero'
import LoadMoreGrid from '@/components/load-more'
import styles from './featured.module.css'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'EAH المميز',
  description: 'الأنشطة المميزة في شبين القناطر والقرى حواليها',
}

export default async function FeaturedPage({
  searchParams,
}: {
  searchParams: Promise<{ qaPreview?: string }>
}) {
  const params = await searchParams
  const preview = await getAdminQaPreviewData(params.qaPreview === '1')
  const [businessesResult, countResult] = await Promise.allSettled([
    getFeaturedBusinesses(),
    getPublishedBusinessCount({ featuredOnly: true }),
  ])
  const publicBusinesses = businessesResult.status === 'fulfilled' ? businessesResult.value : []
  const all = mergeQaPreviewById(
    publicBusinesses,
    preview.businesses.filter((business) => business.is_featured),
  )
  const count = countResult.status === 'fulfilled' ? countResult.value : null
  const unavailable = isCatalogueReadUnavailable({
    listFailed: businessesResult.status === 'rejected',
    listLength: all.length,
    count,
  })

  return (
    <main className={styles.page}>
      <SecondaryHero
        activeKey="featured"
        title="EAH المميز"
        Icon={CrownGoldIcon}
        tone="gold"
        count={all.length}
      />

      <div className={styles.content}>
        {unavailable ? (
          <div className={styles.empty} role="alert">
            <div className={styles.emptyIcon}>
              <TargetIcon size={44} />
            </div>
            <h2 className={styles.emptyTitle}>تعذّر تحميل الأنشطة المميزة</h2>
            <p className={styles.emptyText}>
              حصلت مشكلة مؤقتة أثناء تحميل القسم. جرّب تاني أو راجع مركز المساعدة.
            </p>
            <Link href="/help" className={styles.emptyBtn}>
              مركز المساعدة
            </Link>
          </div>
        ) : all.length > 0 ? (
          <LoadMoreGrid businesses={all} tone="gold" pageSize={10} qaPreview={preview.enabled} />
        ) : (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>
              <TargetIcon size={44} />
            </div>
            <h2 className={styles.emptyTitle}>لسه مفيش أنشطة مميزة</h2>
            <p className={styles.emptyText}>الأنشطة المميزة المعتمدة هتظهر هنا أول ما تتوفر.</p>
            <Link href="/explore" className={styles.emptyBtn}>
              اكتشف الأنشطة
            </Link>
          </div>
        )}
      </div>
    </main>
  )
}
