import { TagIcon } from './icons'
import { normalizePublicContactUrl } from '@/lib/data/public-contacts'
import WmImage from './wm-image'
import styles from './ad-creative-preview.module.css'

type Props = {
  title: string
  imageUrl?: string | null
  linkUrl?: string | null
  businessName?: string
  placementName?: string
  showTitle?: boolean
}

/**
 * Shared, non-interactive preview of an ad creative.
 * It validates persisted and draft URLs at the rendering boundary and never
 * turns advertiser-provided content into an executable link.
 */
export default function AdCreativePreview({
  title,
  imageUrl,
  linkUrl,
  businessName,
  placementName,
  showTitle = true,
}: Props) {
  const safeImageUrl = normalizePublicContactUrl(imageUrl)
  const safeLinkUrl = normalizePublicContactUrl(linkUrl)
  const hasInvalidImage = Boolean(imageUrl?.trim()) && !safeImageUrl
  const hasInvalidLink = Boolean(linkUrl?.trim()) && !safeLinkUrl
  const displayTitle = title.trim() || 'عنوان الإعلان هيظهر هنا'

  return (
    <section className={styles.preview} aria-label="معاينة الإعلان">
      <div className={styles.previewHeader}>
        <div className={styles.previewHeading}>
          <strong>معاينة المحتوى</strong>
          <span>{placementName ? `المساحة: ${placementName}` : 'شكل الإعلان'}</span>
        </div>
        <span className={styles.previewHint}>تصوّر تقريبي</span>
      </div>

      <article className={styles.creative}>
        <div className={styles.media}>
          {safeImageUrl ? (
            <WmImage
              src={safeImageUrl}
              alt={displayTitle}
              fill
              sizes="(max-width: 640px) 100vw, 720px"
              cloudinaryWidth={1440}
              className={styles.image}
            />
          ) : (
            <div className={styles.imageFallback}>
              <TagIcon size={28} />
              <span>صورة الإعلان</span>
            </div>
          )}
          <span className={styles.adBadge}>
            <TagIcon size={12} />
            إعلان
          </span>
        </div>

        <div className={styles.creativeBody}>
          <div className={styles.creativeCopy}>
            {showTitle && <p className={styles.title}>{displayTitle}</p>}
            <p className={styles.business}>{businessName?.trim() || 'اسم النشاط'}</p>
          </div>
          <span className={styles.destination}>
            {safeLinkUrl ? 'رابط الوجهة مضاف' : 'صفحة النشاط'}
          </span>
        </div>
      </article>

      {hasInvalidImage && (
        <p className={styles.validationNote} role="note">
          رابط صورة الإعلان غير صالح؛ لم يتم تحميلها في المعاينة.
        </p>
      )}
      {hasInvalidLink && (
        <p className={styles.validationNote} role="note">
          رابط الوجهة غير صالح؛ لن يتم استخدامه.
        </p>
      )}

      <p className={styles.caption}>
        المعاينة تقريبية؛ قد تختلف الأبعاد وطريقة العرض حسب المساحة والجهاز.
      </p>
    </section>
  )
}
