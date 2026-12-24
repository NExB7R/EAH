import Link from 'next/link'
import WmImage from './wm-image'
import { TagIcon, ArrowLeftIcon, MapPinIcon } from './icons'
import RowCarousel from './row-carousel'
import type { Offer } from '@/lib/data'
import { isQaFixtureBusinessSlug } from '@/lib/data/published-business-pool'
import styles from './offers-strip.module.css'

// ═══════════════════════════════════════════════════════════
// EAH — Offers Strip (Home — Single Row Carousel)
// ═══════════════════════════════════════════════════════════

type Props = {
  offers: Offer[]
  qaPreview?: boolean
}

export default function OffersStrip({ offers, qaPreview = false }: Props) {
  if (offers.length === 0) return null

  return (
    <section className={styles.section}>
      <div className={styles.frame}>
        <header className={styles.header}>
          <div className={styles.titleWrap}>
            <span className={styles.titleIcon}>
              <TagIcon size={22} />
            </span>
            <h2 className={styles.title}>EAH العروض</h2>
          </div>

          <Link href={qaPreview ? '/offers?qaPreview=1' : '/offers'} className={styles.viewAll}>
            <span>شوف الكل</span>
            <ArrowLeftIcon size={16} />
          </Link>
        </header>

        <div className={styles.neonLine} aria-hidden />

        <RowCarousel accent="#C77DFF">
          {offers.map((offer) => (
            <OfferCard key={offer.id} offer={offer} qaPreview={qaPreview} />
          ))}
        </RowCarousel>
      </div>
    </section>
  )
}

export function OfferCard({
  offer,
  layout = 'carousel',
}: {
  offer: Offer
  layout?: 'carousel' | 'grid'
  qaPreview?: boolean
}) {
  const isQaFixture = isQaFixtureBusinessSlug(offer.business?.slug)
  const href = offer.business?.slug
    ? `/businesses/${offer.business.slug}${isQaFixture ? '?qaPreview=1' : ''}`
    : '/offers'
  const isTestOffer =
    isQaFixture || offer.title.includes('اختبار EAH') || offer.description?.includes('اصطناعي')

  return (
    <Link href={href} className={`${styles.card} ${layout === 'grid' ? styles.gridCard : ''}`}>
      <div className={styles.imageWrap}>
        {offer.image_url ? (
          <WmImage
            src={offer.image_url}
            alt={offer.title}
            fill
            sizes="220px"
            cloudinaryWidth={440}
            className={styles.image}
          />
        ) : (
          <div className={styles.imageFallback} aria-hidden>
            <TagIcon size={32} />
          </div>
        )}
        <div className={styles.imageOverlay} aria-hidden />

        <span className={styles.badge}>
          <TagIcon size={11} />
          {isTestOffer ? 'عرض تجريبي' : 'عرض'}
        </span>

        {offer.price !== null && offer.price > 0 && (
          <span className={styles.price}>{offer.price} ج.م</span>
        )}
      </div>

      <div className={styles.body}>
        <h3 className={styles.name}>{offer.title}</h3>
        {offer.description?.trim() && <p className={styles.description}>{offer.description}</p>}
        {offer.business && (
          <p className={styles.meta}>
            <span className={styles.biz}>{offer.business.name}</span>
            {offer.business.area && (
              <>
                <span className={styles.dot}>·</span>
                <MapPinIcon size={11} />
                <span>{offer.business.area}</span>
              </>
            )}
          </p>
        )}
      </div>
    </Link>
  )
}
