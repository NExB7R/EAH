'use client'

import Link from 'next/link'
import type { PublicBusiness } from '@/lib/data'
import BusinessCard from './business-card'
import { CrownGoldIcon, ArrowLeftIcon } from './icons'
import { useFairRotation } from '@/lib/hooks/use-fair-rotation'
import styles from './featured-bento.module.css'

// ═══════════════════════════════════════════════════════════
// EAH — Featured Bento (Home) — Premium 2026
//   • عدالة 100% (Fisher-Yates + sessionStorage)
//   • 4/3/2 حسب الشاشة
//   • تبديل يدوي بأسهم + تلقائي كل 8 ثواني
// ═══════════════════════════════════════════════════════════

type Props = {
  businesses: PublicBusiness[]
  qaPreview?: boolean
}

const PAGE_SIZES = { mobile: 2, tablet: 3, desktop: 4 }
const INTERVAL_MS = 8000

export default function FeaturedBento({ businesses, qaPreview = false }: Props) {
  const { visible, containerRef, setPaused, next, prev, pageSize, canPrev } = useFairRotation<PublicBusiness>({
    items: businesses,
    pageSizes: PAGE_SIZES,
    intervalMs: INTERVAL_MS,
    storageKey: 'eah:featured:home:v3',
  })

  if (businesses.length === 0) return null

  const hasMore = businesses.length > pageSize

  const gridClass =
    visible.length === 1
      ? styles.gridSingle
      : visible.length === 2
        ? styles.gridPair
        : visible.length === 3
          ? styles.gridTrio
          : ''

  return (
    <section ref={containerRef as React.RefObject<HTMLElement>} className={styles.section}>
      <div className={styles.frame}>
        <header className={styles.header}>
          <div className={styles.titleWrap}>
            <span className={styles.titleIcon}>
              <CrownGoldIcon size={22} />
            </span>
            <h2 className={styles.title}>EAH المميز</h2>
          </div>

          <Link href={qaPreview ? '/featured?qaPreview=1' : '/featured'} className={styles.viewAll}>
            <span>شوف الكل</span>
            <ArrowLeftIcon size={16} />
          </Link>
        </header>

        <div className={styles.neonLine} aria-hidden />

        <div
          className={`${styles.carousel} ${hasMore ? styles.carouselScrollable : ''}`}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={(event) => {
            if (!event.currentTarget.contains(document.activeElement)) setPaused(false)
          }}
          onFocus={() => setPaused(true)}
          onBlur={(event) => {
            const nextTarget = event.relatedTarget
            const focusRemainsInside =
              nextTarget instanceof Node && event.currentTarget.contains(nextTarget)
            if (!focusRemainsInside && !event.currentTarget.matches(':hover')) {
              setPaused(false)
            }
          }}
          onTouchStart={() => setPaused(true)}
          onTouchEnd={(event) => {
            if (!event.currentTarget.contains(document.activeElement)) setPaused(false)
          }}
          onTouchCancel={(event) => {
            if (!event.currentTarget.contains(document.activeElement)) setPaused(false)
          }}
        >
          {hasMore && canPrev && (
            <button
              type="button"
              className={`${styles.arrow} ${styles.arrowPrev}`}
              onClick={prev}
              aria-label="السابق"
            >
              <ArrowLeftIcon size={20} />
            </button>
          )}

          <div className={`${styles.grid} ${gridClass}`}>
            {visible.map((b) => (
              <BusinessCard
                key={b.id}
                business={b}
                tone="gold"
                variant="featured"
                context="featured"
                qaPreview={qaPreview}
              />
            ))}
          </div>

          {hasMore && (
            <button
              type="button"
              className={`${styles.arrow} ${styles.arrowNext}`}
              onClick={next}
              aria-label="التالي"
            >
              <ArrowLeftIcon size={20} />
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
