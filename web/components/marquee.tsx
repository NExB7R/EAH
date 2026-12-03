'use client'

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import WmImage from './wm-image'
import type { MarqueeBusiness } from '@/lib/data/marquee-businesses'
import styles from './marquee.module.css'

// ============================================================
// EAH — Marquee (Home Hero)
//   - Circular activity avatars (64-80px)
//   - Random swaps every 2.5s (2 items per swap)
//   - Pauses on hover / touch / focus
//   - Requires >= 8 published businesses
//   - Static under prefers-reduced-motion
// ============================================================

type Props = { businesses: MarqueeBusiness[] }

const VISIBLE_COUNT = 8
const SWAP_INTERVAL_MS = 2500
const SWAP_COUNT = 2
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = copy[i]!
    copy[i] = copy[j]!
    copy[j] = tmp
  }
  return copy
}

function pickRandomIndices(length: number, count: number): number[] {
  const indices = Array.from({ length }, (_, i) => i)
  return shuffle(indices).slice(0, count)
}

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
  // Defensive de-duplication: the database pool should be unique, but the
  // component must never render duplicate React keys if a joined source repeats.
  const uniqueBusinesses = useMemo(() => {
    const seen = new Set<string>()
    return businesses.filter((business) => {
      if (seen.has(business.id)) return false
      seen.add(business.id)
      return true
    })
  }, [businesses])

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
      setVisible((prev) => {
        const next = [...prev]
        const visibleIds = new Set(prev.map((b) => b.id))
        // Sample without replacement. Reusing the same candidate twice in
        // one tick previously produced duplicate IDs (and duplicate React keys).
        const candidates = shuffle(withImage.filter((b) => !visibleIds.has(b.id)))
        if (candidates.length === 0) return prev
        const swapCount = Math.min(SWAP_COUNT, candidates.length, next.length)
        const swapIndices = pickRandomIndices(next.length, swapCount)
        swapIndices.forEach((idx) => {
          const pick = candidates.pop()
          if (pick) next[idx] = pick
        })
        return next
      })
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
      role="region"
      aria-label="أنشطة مقترحة"
    >
      {visible.map((b, index) => {
        const src = b.cover_image_url ?? b.logo_url
        if (!src) return null
        return (
          <Link
            key={b.id}
            href={`/businesses/${b.slug}`}
            className={styles.item}
            aria-label={b.name}
            tabIndex={0}
          >
            <WmImage
              src={src}
              alt={b.name}
              fill
              sizes="(max-width: 640px) 60px, 76px"
              loading={index === 0 ? 'eager' : 'lazy'}
              fetchPriority={index === 0 ? 'high' : 'auto'}
              noWatermark
              className={styles.image}
            />
          </Link>
        )
      })}
    </div>
  )
}
