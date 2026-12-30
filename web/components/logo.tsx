'use client'

import Image from 'next/image'
import Link from 'next/link'
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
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

export default function Logo({
  size = 'md',
  variant = 'full',
  className = '',
  href = '/',
  highPriority = false,
}: LogoProps) {
  const isFull = variant === 'full'
  const isCompact = variant === 'compact'
  const isMark = variant === 'mark'
  const isCrown = variant === 'crown'
  const variantClass = isCompact
    ? styles.compact
    : isMark
      ? styles.mark
      : isCrown
        ? styles.crown
        : ''
  const classNames = [styles.logo, styles[size], variantClass, className].filter(Boolean).join(' ')
  const resetTimer = useRef<number | null>(null)
  const suppressNextClick = useRef(false)
  const [touchActive, setTouchActive] = useState(false)

  useEffect(
    () => () => {
      if (resetTimer.current !== null) window.clearTimeout(resetTimer.current)
    },
    [],
  )

  const handlePointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'touch') return

    // First tap reveals the artwork; a second tap keeps the surrounding link usable.
    suppressNextClick.current = !touchActive
    setTouchActive(true)

    if (resetTimer.current !== null) window.clearTimeout(resetTimer.current)
    resetTimer.current = window.setTimeout(() => {
      setTouchActive(false)
      suppressNextClick.current = false
      resetTimer.current = null
    }, 2200)
  }

  const handleClick = (event: ReactMouseEvent<HTMLElement>) => {
    if (!suppressNextClick.current) return
    suppressNextClick.current = false
    event.preventDefault()
    event.stopPropagation()
  }

  const imageProps = {
    priority: highPriority,
    fetchPriority: highPriority ? ('high' as const) : ('auto' as const),
    decoding: 'async' as const,
  }

  const inner = isFull ? (
    <span className={styles.fullFrame} aria-hidden="true">
      <Image
        className={styles.fullArtwork}
        src="/eah-word.webp"
        alt=""
        width={640}
        height={458}
        sizes="(max-width: 640px) 88vw, 360px"
        {...imageProps}
      />
      <Image
        className={styles.lampArtwork}
        src="/eah-crown.webp"
        alt=""
        width={480}
        height={365}
        sizes="(max-width: 640px) 58vw, 220px"
        {...imageProps}
      />
    </span>
  ) : (
    <>
      <span className={styles.iconFrame} aria-hidden="true">
        <Image
          className={styles.iconArtwork}
          src="/eah-crown.webp"
          alt=""
          width={480}
          height={365}
          sizes={isCompact ? '44px' : '(max-width: 640px) 84px, 120px'}
          {...imageProps}
        />
      </span>
      {isCompact && (
        <span className={styles.compactWord} aria-hidden="true">
          <b>EAH</b>
          <small>اللي نفسك فيه</small>
        </span>
      )}
    </>
  )

  const interactionProps = {
    onPointerDown: handlePointerDown,
    onClick: handleClick,
    'data-active': touchActive,
  }

  if (href) {
    return (
      <Link
        href={href}
        className={classNames}
        data-variant={variant}
        aria-label="EAH — الرئيسية"
        {...interactionProps}
      >
        {inner}
      </Link>
    )
  }

  return (
    <span
      className={classNames}
      data-variant={variant}
      role="img"
      aria-label="EAH — اللي نفسك فيه"
      tabIndex={0}
      {...interactionProps}
    >
      {inner}
    </span>
  )
}
