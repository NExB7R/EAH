'use client'

import { useEffect, useId, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import Link from 'next/link'
import styles from './logo.module.css'

type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
type Variant = 'full' | 'compact' | 'mark' | 'crown'

type LogoProps = {
  size?: Size
  variant?: Variant
  className?: string
  href?: string | null
  highPriority?: boolean
}

function LanternArtwork({ compact, id }: { compact: boolean; id: string }) {
  const gold = id + '-gold'
  const goldLight = id + '-gold-light'
  const glass = id + '-glass'
  const smoke = id + '-smoke'

  return (
    <svg
      className={compact ? styles.compactArtwork : styles.artwork}
      viewBox={compact ? '0 0 300 300' : '0 0 720 300'}
      role="presentation"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff0bc" />
          <stop offset="0.22" stopColor="#e9c274" />
          <stop offset="0.48" stopColor="#9d6324" />
          <stop offset="0.7" stopColor="#f5d995" />
          <stop offset="1" stopColor="#8f5b25" />
        </linearGradient>
        <linearGradient id={goldLight} x1="0" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#fff5d7" />
          <stop offset="0.5" stopColor="#dfb66c" />
          <stop offset="1" stopColor="#a36b2a" />
        </linearGradient>
        <linearGradient id={glass} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b1858" />
          <stop offset="0.55" stopColor="#13091f" />
          <stop offset="1" stopColor="#6c2991" />
        </linearGradient>
        <linearGradient id={smoke} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#9a4bdb" stopOpacity="0.3" />
          <stop offset="0.48" stopColor="#d7a6ff" />
          <stop offset="1" stopColor="#f3d8ff" stopOpacity="0.9" />
        </linearGradient>
      </defs>

      <g className={styles.smokeGroup} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path
          className={styles.smokePath}
          stroke={'url(#' + smoke + ')'}
          strokeWidth="5.5"
          d="M158 99 C137 61 165 29 199 43 C235 58 231 87 209 105 C187 124 211 149 244 133 C275 118 272 80 299 71 C330 61 355 85 345 109 C335 132 307 127 301 149 C294 174 326 181 350 163 C380 141 388 118 418 125 C443 131 445 155 469 151"
        />
        <path
          className={styles.smokePath + ' ' + styles.smokeFine}
          stroke={'url(#' + smoke + ')'}
          strokeWidth="3.1"
          d="M165 91 C174 68 201 62 222 81 C244 100 229 116 247 127 C267 139 291 122 307 99 C326 72 355 78 373 96 C391 114 382 130 400 139"
        />
        <path
          className={styles.smokePath + ' ' + styles.smokeFine}
          stroke={'url(#' + smoke + ')'}
          strokeWidth="2.6"
          d="M183 81 C198 31 254 18 278 49 C304 82 265 106 281 127 C297 149 333 130 355 111 C378 91 402 95 416 115"
        />
      </g>

      <g className={styles.lanternGroup} strokeLinejoin="round">
        <path
          d="M145 88 C132 69 140 46 159 39 C180 31 201 47 199 68 C198 77 193 84 186 90"
          fill="none"
          stroke={'url(#' + goldLight + ')'}
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M121 103 L145 86 L188 86 L211 103 L201 115 L131 115 Z"
          fill={'url(#' + goldLight + ')'}
          stroke={'url(#' + gold + ')'}
          strokeWidth="3"
        />
        <path
          d="M131 114 Q165 98 200 114 L192 202 Q165 222 137 202 Z"
          fill={'url(#' + gold + ')'}
          stroke="#f8dda0"
          strokeWidth="3"
        />
        <path
          d="M145 123 Q165 114 186 123 L181 191 Q165 200 149 191 Z"
          fill={'url(#' + glass + ')'}
          stroke="#f1d18a"
          strokeWidth="2.5"
        />
        <path
          d="M165 135 C149 154 153 174 165 184 C178 173 181 154 165 135 Z"
          fill="#f8d58b"
          opacity="0.95"
        />
        <path
          d="M165 146 C157 159 160 169 165 174 C171 165 172 157 165 146 Z"
          fill="#fff4c9"
        />
        <path d="M136 132 L140 187 M194 132 L190 187" stroke="#fff0bd" strokeOpacity="0.72" strokeWidth="2" />
        <path
          d="M137 204 Q165 221 193 204 L210 221 Q165 243 120 221 Z"
          fill={'url(#' + gold + ')'}
          stroke="#f4d58f"
          strokeWidth="3"
        />
        <path d="M133 218 Q165 232 197 218" fill="none" stroke="#fff0bd" strokeWidth="2" opacity="0.8" />
        <path d="M155 239 L175 239 L169 250 L161 250 Z" fill={'url(#' + goldLight + ')'} />
        <path d="M119 105 L106 119 M212 105 L225 119" stroke="#f0d18b" strokeWidth="4" strokeLinecap="round" />
      </g>

      <g className={styles.sparkles} fill="#ead0ff">
        <circle cx="244" cy="54" r="3.4" />
        <circle cx="286" cy="40" r="2.1" />
        <circle cx="329" cy="65" r="2.6" />
        <circle cx="384" cy="78" r="2" />
        <circle cx="432" cy="103" r="2.4" />
      </g>
    </svg>
  )
}

export default function Logo({
  size = 'md',
  variant = 'full',
  className = '',
  href = '/',
}: LogoProps) {
  const isFull = variant === 'full'
  const isCompact = variant === 'compact'
  const isMark = variant === 'mark'
  const isCrown = variant === 'crown'
  const isIcon = isCompact || isMark || isCrown
  const variantClass = isCompact
    ? styles.compact
    : isMark
      ? styles.mark
      : isCrown
        ? styles.crown
        : ''
  const cls = [styles.logo, styles[size], variantClass, className].filter(Boolean).join(' ')
  const generatedId = useId().replace(/:/g, '')
  const resetTimer = useRef<number | null>(null)
  const [touchActive, setTouchActive] = useState(false)

  useEffect(
    () => () => {
      if (resetTimer.current !== null) window.clearTimeout(resetTimer.current)
    },
    [],
  )

  const handlePointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'touch') return

    setTouchActive(true)
    if (resetTimer.current !== null) window.clearTimeout(resetTimer.current)
    resetTimer.current = window.setTimeout(() => {
      setTouchActive(false)
      resetTimer.current = null
    }, 1800)
  }

  const inner = (
    <>
      <span className={styles.artFrame} aria-hidden="true">
        <LanternArtwork compact={isIcon} id={'eah-' + generatedId} />
      </span>

      {isFull && (
        <>
          <span className={styles.wordmark}>EAH</span>
          <span className={styles.tagline}>اللي نفسك فيه</span>
        </>
      )}

      {isCompact && (
        <span className={styles.compactWord} aria-hidden="true">
          <b>EAH</b>
          <small>اللي نفسك فيه</small>
        </span>
      )}
    </>
  )

  if (href) {
    return (
      <Link
        href={href}
        className={cls}
        data-variant={variant}
        data-active={touchActive}
        aria-label="EAH — الرئيسية"
        onPointerDown={handlePointerDown}
      >
        {inner}
      </Link>
    )
  }

  return (
    <span
      className={cls}
      data-variant={variant}
      data-active={touchActive}
      role="img"
      aria-label="EAH — اللي نفسك فيه"
      onPointerDown={handlePointerDown}
    >
      {inner}
    </span>
  )
}
