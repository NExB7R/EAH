'use client'

import { useEffect, useRef, useState } from 'react'
import { AREAS } from '@/lib/data/area-list'
import styles from './area-dropdown.module.css'

const normalize = (s: string) =>
  s
    .trim()
    .replace(/[\u064B-\u0652\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')

export default function AreaDropdown({
  value,
  onChange,
  disabled,
}: {
  value: string
  onChange: (v: string) => void
  disabled?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const wrapRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const needle = normalize(query)
  const matches = AREAS.filter((a) => normalize(a).includes(needle))
  const custom = query.trim()
  const exact = AREAS.find((a) => normalize(a) === needle)

  const choose = (next: string) => {
    onChange(next)
    setOpen(false)
  }

  return (
    <div ref={wrapRef} className={styles.dropdown}>
      <button
        type="button"
        className={`${styles.trigger} ${open ? styles.triggerOpen : ''}`}
        onClick={() => {
          if (disabled) return
          setQuery('')
          setOpen((v) => !v)
        }}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className={value ? styles.value : styles.placeholder}>{value || 'اختر منطقتك'}</span>
        <span className={`${styles.chevron} ${open ? styles.chevronOpen : ''}`} aria-hidden>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </span>
      </button>

      {open && (
        <div className={styles.panel}>
          <input
            type="text"
            className={styles.search}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter') return
              e.preventDefault()
              const pick = exact ?? (matches.length === 1 ? matches[0] : custom)
              if (pick) choose(pick)
            }}
            placeholder="اكتب اسم منطقتك"
            aria-label="ابحث عن منطقتك"
            maxLength={60}
            autoFocus
          />
          <div role="listbox">
            {matches.map((a) => (
              <button
                key={a}
                type="button"
                role="option"
                aria-selected={a === value}
                className={`${styles.item} ${a === value ? styles.itemActive : ''}`}
                onClick={() => choose(a)}
              >
                {a}
              </button>
            ))}
            {custom && !exact && (
              <button
                type="button"
                role="option"
                aria-selected={custom === value}
                className={styles.item}
                onClick={() => choose(custom)}
              >
                استخدم «{custom}»
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
