'use client'

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import WmImage from './wm-image'
import type { MarqueeBusiness } from '@/lib/data/marquee-businesses'
import { rotateMarqueeItems, uniqueById } from '@/lib/data/marquee-rotation'
import styles from './marquee.module.css'

// ============================================================
// EAH — Marquee (Home Hero)
//   - Responsive image cards with activity name, hook and rating
//   - Random swaps every 5.5s (2 items per swap)
//   - Pauses on hover / touch / focus
//   - Requires >= 8 published businesses
//   - Static under prefers-reduced-motion
// ============================================================

type Props = { businesses: MarqueeBusiness[] }

const VISIBLE_COUNT = 8
const SWAP_INTERVAL_MS = 5500
const SWAP_COUNT = 2
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

function subscribeToReducedMotion(onChange: () => void): () => void {
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY)
  mediaQuery.addEventListener('change', onChange)
  return () => mediaQuery.removeEventListener('change', onChange)
}

function getReducedMotionSnapshot(): boolean {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches
}

function getReducedMotionServerSnapshot(): boolean {
  return false
}

function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  )
}

export default function Marquee({ businesses }: Props) {
  const uniqueBusinesses = useMemo(() => uniqueById(businesses), [businesses])
  const withImage = useMemo(
    () => uniqueBusinesses.filter((b) => b.cover_image_url || b.logo_url),
    [uniqueBusinesses],
  )

  const initialVisible = useMemo(() => {
    if (withImage.length < VISIBLE_COUNT) return []
    const featured = withImage.filter((b) => b.is_featured)
    const others = withImage.filter((b) => !b.is_featured)
    return [...featured, ...others].slice(0, VISIBLE_COUNT)
  }, [withImage])

  const [visible, setVisible] = useState(initialVisible)
  const [paused, setPaused] = useState(false)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    if (paused || reducedMotion || visible.length === 0) return
    const interval = setInterval(() => {
      setVisible((prev) => rotateMarqueeItems(prev, withImage, SWAP_COUNT))
    }, SWAP_INTERVAL_MS)
    return () => clearInterval(interval)
  }, [paused, reducedMotion, withImage, visible.length])

  if (visible.length === 0) return null

  return (
    <div
      className={styles.wrap}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      onTouchCancel={() => setPaused(false)}
      role="region"
      aria-label="أنشطة مقترحة"
    >
      {visible.map((b, index) => {
        const src = b.cover_image_url ?? b.logo_url
        if (!src) return null
        const ratingLabel =
          b.rating_count > 0 ? `\u062a\u0642\u064a\u064a\u0645 ${b.rating_avg.toFixed(1)} \u00b7 ${b.rating_count}` : '\u062c\u062f\u064a\u062f \u0639\u0644\u0649 EAH'
        return (
          <Link
            key={b.id}
            href={`/businesses/${b.slug}`}
            className={styles.item}
            aria-label={`${b.name}. ${b.hook?.trim() || '\u0627\u0639\u0631\u0641 \u062a\u0641\u0627\u0635\u064a\u0644 \u0627\u0644\u0646\u0634\u0627\u0637'} . ${ratingLabel}`}
          >
            <span className={styles.media}>
              <WmImage
                src={src}
                alt={b.name}
                fill
                sizes="(max-width: 420px) 42vw, (max-width: 760px) 34vw, 170px"
                loading={index === 0 ? 'eager' : 'lazy'}
                fetchPriority={index === 0 ? 'high' : 'auto'}
                noWatermark
                className={styles.image}
              />
            </span>
            <span className={styles.content}>
              <strong className={styles.name}>{b.name}</strong>
              <span className={styles.hook}>
                {b.hook?.trim() || '\u0627\u0639\u0631\u0641 \u062a\u0641\u0627\u0635\u064a\u0644 \u0627\u0644\u0646\u0634\u0627\u0637'}
              </span>
              <span className={styles.rating}>
                {b.rating_count > 0 ? (
                  <>
                    <span aria-hidden="true">★</span>
                    <span>{b.rating_avg.toFixed(1)}</span>
                    <span className={styles.ratingCount}>({b.rating_count})</span>
                  </>
                ) : (
                  <span className={styles.newLabel}>اكتشف النشاط</span>
                )}
              </span>
            </span>
          </Link>
        )
      })}
    </div>
  )
}
