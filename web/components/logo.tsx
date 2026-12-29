import Link from 'next/link'
import LampArt from './lamp-art'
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
}: LogoProps) {
  const variantCls = variant === 'crown' || variant === 'mark' ? styles.crownOnly : ''
  const cls = [styles.logo, styles[size], variantCls, className].filter(Boolean).join(' ')
  const lampOnly = variant === 'crown' || variant === 'mark'

  const inner = (
    <>
      <LampArt className={styles.lamp} />
      {!lampOnly && (
        <span className={styles.words} aria-hidden>
          <span className={styles.name}>EAH</span>
          {variant === 'full' && <span className={styles.slogan}>اللى نفسك فيه؟</span>}
        </span>
      )}
    </>
  )

  if (href) {
    return (
      <Link href={href} className={cls} aria-label="EAH — اللى نفسك فيه ؟">
        {inner}
      </Link>
    )
  }

  return (
    <span className={cls} aria-label="EAH — اللى نفسك فيه ؟">
      {inner}
    </span>
  )
}
