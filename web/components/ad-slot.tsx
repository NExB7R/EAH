import Link from 'next/link'
import WmImage from './wm-image'
import { ExternalLinkIcon, TagIcon } from './icons'
import type { ActiveAd } from '@/lib/data/ads'
import { normalizePublicContactUrl } from '@/lib/data/public-contacts'
import styles from './ad-slot.module.css'

type Props = {
  ads: ActiveAd[]
  variant?: 'banner' | 'card' | 'inline'
}

function AdCard({ ad, variant }: { ad: ActiveAd; variant: NonNullable<Props['variant']> }) {
  const className = `${styles.wrap} ${styles[variant]}`
  // Revalidate persisted URLs at the public rendering boundary. Older/imported rows
  // may predate the request-form schema and must never create executable anchors.
  const safeImageUrl = normalizePublicContactUrl(ad.image_url)
  const safeLinkUrl = normalizePublicContactUrl(ad.link_url)

  const inner = (
    <>
      <div className={styles.imageWrap}>
        {safeImageUrl ? (
          <WmImage
            src={safeImageUrl}
            alt={ad.title}
            fill
            sizes="(max-width: 640px) 84vw, (max-width: 1024px) 46vw, 420px"
            cloudinaryWidth={840}
            className={styles.image}
          />
        ) : (
          <div className={styles.imageFallback} aria-hidden>
            <TagIcon size={32} />
          </div>
        )}
        {variant !== 'inline' && (
          <span className={styles.badge} aria-label="محتوى إعلاني">
            <TagIcon size={11} />
            إعلان
          </span>
        )}
      </div>

      <div className={styles.body}>
        {variant === 'inline' && (
          <span className={styles.badge}>
            <TagIcon size={11} />
            إعلان
          </span>
        )}
        <h3 className={styles.title}>{ad.title}</h3>
        {ad.business && (
          <p className={styles.biz}>
            <span>{ad.business.name}</span>
            <ExternalLinkIcon size={12} />
          </p>
        )}
      </div>
    </>
  )

  if (safeLinkUrl) {
    return (
      <Link
        href={safeLinkUrl}
        className={className}
        target="_blank"
        rel="noopener noreferrer sponsored"
        aria-label={`افتح الإعلان: ${ad.title}`}
      >
        {inner}
      </Link>
    )
  }

  if (ad.business?.slug) {
    return (
      <Link
        href={`/businesses/${ad.business.slug}`}
        className={className}
        aria-label={`اعرف المزيد عن ${ad.title} لدى ${ad.business.name}`}
      >
        {inner}
      </Link>
    )
  }

  return <article className={className} aria-label={`إعلان: ${ad.title}`}>{inner}</article>
}

export default function AdSlot({ ads, variant = 'banner' }: Props) {
  if (ads.length === 0) return null

  if (ads.length === 1) {
    const ad = ads[0]
    return ad ? <AdCard ad={ad} variant={variant} /> : null
  }

  return (
    <div
      className={variant === 'banner' ? styles.multiBanner : styles.multiList}
      role="list"
      aria-label="إعلانات متاحة"
      data-ad-count={ads.length}
    >
      {ads.map((ad) => (
        <div key={ad.id} role="listitem">
          <AdCard ad={ad} variant={variant} />
        </div>
      ))}
    </div>
  )
}
