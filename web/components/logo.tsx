import Image from 'next/image'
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
  const isIcon = isCompact || isMark
  const variantClass = isCompact ? styles.compact : isMark ? styles.mark : ''
  const imageSrc = isFull ? '/eah-word.webp' : isIcon ? '/icon-256.png' : '/eah-crown.webp'
  const imageClass = isFull ? styles.wordmark : styles.lampMark
  const cls = [styles.logo, styles[size], variantClass, className].filter(Boolean).join(' ')
  const image = (
    <Image
      className={imageClass}
      src={imageSrc}
      alt={isFull ? 'EAH' : ''}
      aria-hidden={!isFull}
      width={isFull ? 720 : isIcon ? 256 : 560}
      height={isFull ? 515 : isIcon ? 256 : 427}
      loading={highPriority ? 'eager' : 'lazy'}
      fetchPriority={highPriority ? 'high' : 'auto'}
      decoding="async"
      sizes={
        isFull
          ? '(max-width: 640px) 300px, (max-width: 1024px) 340px, 360px'
          : isCompact
            ? '44px'
            : '(max-width: 640px) 84px, 120px'
      }
    />
  )

  const inner = (
    <>
      {image}
      {isCompact && (
        <span className={styles.compactWord} aria-hidden="true">
          <b>EAH</b>
          <small>اللى نفسك فيه؟</small>
        </span>
      )}
    </>
  )

  if (href) {
    return (
      <Link href={href} className={cls} data-variant={variant} aria-label="EAH — الرئيسية">
        {inner}
      </Link>
    )
  }

  return (
    <span
      className={cls}
      data-variant={variant}
      role={isFull ? undefined : 'img'}
      aria-label={isFull ? undefined : 'EAH'}
    >
      {inner}
    </span>
  )
}
