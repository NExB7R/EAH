import Link from 'next/link'
import BusinessCard from './business-card'
import { SunriseIcon, ArrowLeftIcon } from './icons'
import RowCarousel from './row-carousel'
import type { PublicBusiness } from '@/lib/data'
import styles from './new-row.module.css'

// ═══════════════════════════════════════════════════════════
// EAH — New Row (Home)
//   • Unified BusinessCard
//   • Smart layout: ≤3 items → centered grid, >3 → carousel
// ═══════════════════════════════════════════════════════════

type Props = {
  businesses: PublicBusiness[]
  favoriteIds?: Set<string>
  limit?: number
  qaPreview?: boolean
}

export default function NewRow({
  businesses,
  limit = 12,
  favoriteIds = new Set(),
  qaPreview = false,
}: Props) {
  if (businesses.length === 0) return null
  const visible = businesses.slice(0, limit)
  const useGrid = visible.length <= 3

  const cards = visible.map((b) => (
    <div key={b.id} className={styles.cardWrap}>
      <BusinessCard
        business={b}
        tone="pink"
        context="new"
        isFavorite={favoriteIds.has(b.id)}
        qaPreview={qaPreview}
      />
    </div>
  ))

  return (
    <section className={styles.section}>
      <div className={styles.frame}>
        <header className={styles.header}>
          <div className={styles.titleWrap}>
            <span className={styles.titleIcon}>
              <SunriseIcon size={22} />
            </span>
            <div className={styles.titleText}>
              <h2 className={styles.title}>EAH الجديد</h2>
              <p className={styles.subtitle}>أحدث الأنشطة المنشورة</p>
            </div>
          </div>

          <Link href={qaPreview ? '/new?qaPreview=1' : '/new'} className={styles.viewAll}>
            <span>شوف الكل</span>
            <ArrowLeftIcon size={16} />
          </Link>
        </header>

        <div className={styles.neonLine} aria-hidden />

        {useGrid ? (
          <div
            className={`${styles.centeredGrid} ${visible.length === 1 ? styles.singleCard : ''}`}
          >
            {cards}
          </div>
        ) : (
          <RowCarousel accent="#F472B6">{cards}</RowCarousel>
        )}
      </div>
    </section>
  )
}
