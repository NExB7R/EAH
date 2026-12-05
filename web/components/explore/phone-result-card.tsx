'use client'

import Link from 'next/link'
import Avatar from '@/components/avatar'
import { CheckCircleIcon, ShieldCheckIcon, LockIcon, StoreIcon } from '@/components/icons'
import type { PhoneSearchResult, LinkedBusiness } from '@/lib/types/phone-search'
import { getPublishedBusinessHref } from '@/lib/utils/published-business-href'
import styles from './phone-result-card.module.css'

type Props = { result: PhoneSearchResult }

export function PhoneResultCard({ result }: Props) {
  if (!result.ok) return null

  if (!result.found) {
    if (result.reason === 'privacy') {
      return (
        <div className={styles.card}>
          <p className={styles.hint}>هذا الرقم مسجل، لكن صاحبه اختار عدم عرض بياناته</p>
        </div>
      )
    }
    return null
  }

  const hasName = Boolean(result.display_name)

  return (
    <div className={styles.card} role="status" aria-live="polite">
      <Header result={result} hasName={hasName} />
      {result.bio && (
        <p className={styles.bio} dir="rtl">
          {result.bio}
        </p>
      )}
      {result.business && <BusinessSection business={result.business} />}
      {result.viewer === 'admin' && result.phone && (
        <div className={styles.phoneRow}>
          <span>الهاتف:</span>
          <span dir="ltr">{result.phone}</span>
        </div>
      )}
    </div>
  )
}

function Header({
  result,
  hasName,
}: {
  result: Extract<PhoneSearchResult, { found: true }>
  hasName: boolean
}) {
  if (!hasName) {
    const message =
      result.privacy_mode === 'trust_only'
        ? 'صاحب الرقم اختار إظهار النشاط العام فقط'
        : result.privacy_mode === 'anonymous'
          ? 'صاحب الرقم اختار عدم عرض بياناته الشخصية'
          : 'لا توجد بيانات شخصية متاحة لهذا الرقم'

    return (
      <div className={styles.header}>
        <div className={styles.anonIcon}>
          <LockIcon size={20} />
        </div>
        <div className={styles.info}>
          <strong className={styles.anonTitle}>
            {result.privacy_mode === 'trust_only' ? 'النشاط العام فقط' : 'رقم مسجل'}
          </strong>
          <span className={styles.anonHint}>{message}</span>
        </div>
        {result.viewer === 'admin' && (
          <span className={styles.adminBadge}>
            <ShieldCheckIcon size={10} />
            عرض أدمن
          </span>
        )}
      </div>
    )
  }

  return (
    <div className={styles.header}>
      <Avatar
        displayName={result.display_name ?? 'مستخدم EAH'}
        avatarUrl={result.avatar_url ?? null}
        role="customer"
        size="sm"
      />
      <div className={styles.info}>
        <strong className={styles.name}>{result.display_name}</strong>
        {result.viewer === 'admin' && (
          <span className={styles.adminBadge}>
            <ShieldCheckIcon size={10} />
            عرض أدمن
          </span>
        )}
      </div>
    </div>
  )
}

function BusinessSection({ business }: { business: LinkedBusiness }) {
  return (
    <Link
      href={getPublishedBusinessHref(true, business.slug) ?? '/explore'}
      className={styles.businessCard}
    >
      <div className={styles.businessHeader}>
        <StoreIcon size={16} />
        <strong>{business.name}</strong>
        {business.is_verified && <CheckCircleIcon size={12} />}
      </div>
      <div className={styles.businessMeta}>
        <span>{business.type}</span>
        {business.rating_count > 0 && business.rating_avg !== null && (
          <span>
            ⭐ {business.rating_avg.toFixed(1)} ({business.rating_count})
          </span>
        )}
        <span className={business.is_open ? styles.openNow : styles.closed}>
          {business.is_open ? 'مفتوح الآن' : 'مغلق'}
        </span>
        {business.area && <span>{business.area}</span>}
      </div>
    </Link>
  )
}
