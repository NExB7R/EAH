import Link from 'next/link'
import { TagIcon, ArrowLeftIcon } from './icons'
import AdSlot from './ad-slot'
import type { ActiveAd } from '@/lib/data/ads'
import type { AdSlot as Slot } from '@/lib/data/subscriptions'
import { getAdSlotPlacement } from '@/lib/ads/placements'
import styles from './ad-placement.module.css'

type Props = {
  slot: Pick<Slot, 'id' | 'code' | 'name_ar' | 'description'>
  ads: ActiveAd[]
  isConfigured?: boolean
}

export default function AdPlacement({ slot, ads, isConfigured = true }: Props) {
  if (isConfigured && ads.length > 0) return <AdSlot ads={ads} variant="banner" />

  const placement = getAdSlotPlacement(slot.code)
  if (!placement) return null

  return (
    <aside
      className={styles.placeholder}
      aria-label={`مساحة إعلانية: ${slot.name_ar}`}
      data-ad-slot={slot.code}
      data-ad-placement={placement.displayCode}
    >
      <span className={styles.visual} aria-hidden="true">
        <span className={styles.visualBrand}>EAH</span>
        <span className={styles.visualTag}>
          <TagIcon size={13} />
          مساحة إعلانية
        </span>
        <code>{placement.displayCode}</code>
      </span>
      <div className={styles.copy}>
        <span className={styles.eyebrow}>مساحة إعلانية</span>
        <strong className={styles.title}>{slot.name_ar}</strong>
        <span className={styles.description}>{placement.summary}</span>
        <span className={styles.meta}>
          {placement.placement}
          <code>{placement.displayCode}</code>
        </span>
      </div>
      {isConfigured ? (
        <Link href="/advertise" className={styles.cta}>
          أعلن هنا
          <ArrowLeftIcon size={14} />
        </Link>
      ) : (
        <span className={styles.pending} role="status">
          بانتظار التفعيل
        </span>
      )}
    </aside>
  )
}
