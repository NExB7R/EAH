'use client'

import Link from 'next/link'
import { useSearchParams, useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { SearchIcon, CloseIcon } from '@/components/icons'
import styles from './ads.module.css'

type FilterKey = 'all' | 'pending' | 'active' | 'paused' | 'expired' | 'rejected'
type Counts = Record<FilterKey, number>

const TABS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'الكل' },
  { key: 'pending', label: 'بانتظار' },
  { key: 'active', label: 'مفعّل' },
  { key: 'paused', label: 'متوقف' },
  { key: 'expired', label: 'منتهي' },
  { key: 'rejected', label: 'مرفوض' },
]

export default function AdsFilters({ counts }: { counts: Counts }) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const current = searchParams.get('status') ?? 'all'
  const [q, setQ] = useState(searchParams.get('q') ?? '')

  useEffect(() => {
    const timer = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString())
      if (q.trim()) params.set('q', q.trim())
      else params.delete('q')
      const next = params.toString()
      if (next !== searchParams.toString()) {
        router.replace(next ? `/admin/ads?${next}` : '/admin/ads', { scroll: false })
      }
    }, 350)
    return () => clearTimeout(timer)
  }, [q, router, searchParams])

  return (
    <div className={styles.filterWrap}>
      <nav className={styles.tabs} aria-label="تصفية الإعلانات">
        {TABS.map((tab) => {
          const active = tab.key === current
          const params = new URLSearchParams(searchParams.toString())
          if (tab.key === 'all') params.delete('status')
          else params.set('status', tab.key)
          const query = params.toString()
          const href = query ? `/admin/ads?${query}` : '/admin/ads'

          return (
            <Link
              key={tab.key}
              href={href}
              className={`${styles.tab} ${active ? styles.tabActive : ''}`}
              aria-current={active ? 'page' : undefined}
            >
              {tab.label}
              <span className={styles.tabCount} aria-label={`${counts[tab.key]} إعلان`}>
                {counts[tab.key]}
              </span>
            </Link>
          )
        })}
      </nav>

      <div className={styles.searchWrap}>
        <SearchIcon size={16} className={styles.searchIcon} />
        <input
          type="search"
          value={q}
          onChange={(event) => setQ(event.target.value)}
          placeholder="ابحث بعنوان الإعلان أو النشاط..."
          className={styles.searchInput}
          dir="rtl"
          aria-label="البحث في الإعلانات"
        />
        {q && (
          <button
            type="button"
            onClick={() => setQ('')}
            className={styles.searchClear}
            aria-label="مسح البحث"
          >
            <CloseIcon size={14} />
          </button>
        )}
      </div>
    </div>
  )
}
