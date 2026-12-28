'use client'

import { useMemo, useState, useTransition } from 'react'
import { TagIcon, CloseIcon, CheckIcon, AlertIcon } from '@/components/icons'
import { cancelMyAd } from './actions'
import type { AdRow } from './types'
import { normalizePublicContactUrl } from '@/lib/data/public-contacts'
import AdCreativePreview from '@/components/ad-creative-preview'
import styles from './ads.module.css'

type Props = {
  ads: AdRow[]
  businessName?: string
}

const STATUS_LABEL: Record<AdRow['status'], string> = {
  pending: 'بانتظار الموافقة',
  rejected: 'مرفوض',
  active: 'مفعّل',
  expired: 'منتهي',
  paused: 'متوقف',
}

const STATUS_TONE: Record<AdRow['status'], string> = {
  pending: 'warning',
  rejected: 'danger',
  active: 'ok',
  expired: 'muted',
  paused: 'muted',
}

function formatDate(iso: string | null): string {
  if (!iso) return '—'
  const date = new Date(iso)
  if (!Number.isFinite(date.getTime())) return '—'
  return date.toLocaleString('ar-EG-u-nu-latn', {
    timeZone: 'Africa/Cairo',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
}

export default function AdsList({ ads, businessName }: Props) {
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const [filter, setFilter] = useState<string>('all')
  const [removedIds, setRemovedIds] = useState<Set<string>>(new Set())

  const visible = useMemo(() => ads.filter((ad) => !removedIds.has(ad.id)), [ads, removedIds])

  const stats = useMemo(() => {
    const count = (status: AdRow['status']) => visible.filter((ad) => ad.status === status).length
    return {
      total: visible.length,
      pending: count('pending'),
      active: count('active'),
      paused: count('paused'),
      rejected: count('rejected'),
      expired: count('expired'),
    }
  }, [visible])

  const filtered = useMemo(() => {
    if (filter === 'all') return visible
    return visible.filter((ad) => ad.status === filter)
  }, [visible, filter])

  const handleCancel = (id: string, title: string) => {
    if (!confirm(`تأكيد حذف طلب الإعلان "${title}"؟`)) return
    setError(null)
    setRemovedIds((previous) => new Set([...previous, id]))
    startTransition(async () => {
      const restoreAd = () => {
        setRemovedIds((previous) => {
          const next = new Set(previous)
          next.delete(id)
          return next
        })
      }

      try {
        const result = await cancelMyAd(id)
        if (!result.ok) {
          restoreAd()
          setError(result.error)
        }
      } catch {
        restoreAd()
        setError('تعذر الاتصال بالخادم؛ لم يتم تأكيد حذف الطلب. حدّث القائمة وحاول مرة أخرى.')
      }
    })
  }

  if (ads.length === 0) return null

  return (
    <>
      <div className={styles.statsGrid}>
        {[
          { label: 'إجمالي', value: stats.total },
          { label: 'بانتظار', value: stats.pending, warn: stats.pending > 0 },
          { label: 'مفعّل', value: stats.active, ok: true },
          { label: 'متوقف', value: stats.paused },
          { label: 'مرفوض', value: stats.rejected },
          { label: 'منتهي', value: stats.expired },
        ].map((item) => (
          <div
            key={item.label}
            className={`${styles.statCard} ${item.warn ? styles.statWarn : ''} ${item.ok ? styles.statOk : ''}`}
          >
            <span className={styles.statValue}>{item.value}</span>
            <span className={styles.statLabel}>{item.label}</span>
          </div>
        ))}
      </div>

      <div className={styles.filterTabs} role="group" aria-label="تصفية إعلاناتي">
        {[
          { key: 'all', label: 'الكل', count: stats.total },
          { key: 'pending', label: 'بانتظار', count: stats.pending },
          { key: 'active', label: 'مفعّل', count: stats.active },
          { key: 'paused', label: 'متوقف', count: stats.paused },
          { key: 'rejected', label: 'مرفوض', count: stats.rejected },
          { key: 'expired', label: 'منتهي', count: stats.expired },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilter(item.key)}
            className={`${styles.filterTab} ${filter === item.key ? styles.filterTabActive : ''}`}
            aria-pressed={filter === item.key}
          >
            {item.label} <span className={styles.filterCount}>{item.count}</span>
          </button>
        ))}
      </div>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      {filtered.length === 0 ? (
        <p className={styles.emptyFiltered}>مفيش إعلانات في الحالة دي</p>
      ) : (
        <div className={styles.list}>
          {filtered.map((ad) => {
            const tone = STATUS_TONE[ad.status]
            const imageUrl = normalizePublicContactUrl(ad.image_url)
            const destinationUrl = normalizePublicContactUrl(ad.link_url)
            const canCancel = ad.status === 'pending' || ad.status === 'rejected'

            return (
              <article key={ad.id} className={`${styles.card} ${pending ? styles.pending : ''}`}>
                <div className={styles.cardHead}>
                  <span className={styles.slotBadge}>
                    <TagIcon size={12} />
                    {ad.slot_name}
                  </span>
                  <span className={`${styles.status} ${styles[tone]}`}>
                    {ad.status === 'pending' && <AlertIcon size={11} />}
                    {ad.status === 'active' && <CheckIcon size={11} />}
                    {STATUS_LABEL[ad.status]}
                  </span>
                </div>

                <h3 className={styles.cardTitle}>{ad.title}</h3>

                <AdCreativePreview
                  title={ad.title}
                  imageUrl={ad.image_url}
                  linkUrl={ad.link_url}
                  businessName={businessName}
                  placementName={ad.slot_name}
                />

                {imageUrl ? (
                  <p className={styles.cardMeta}>
                    <a
                      href={imageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.link}
                    >
                      عرض صورة الإعلان
                    </a>
                  </p>
                ) : ad.image_url ? (
                  <p className={styles.cardMeta} role="note">
                    رابط صورة الإعلان غير صالح؛ تم تعطيل فتحه.
                  </p>
                ) : null}

                {destinationUrl ? (
                  <p className={styles.cardMeta}>
                    <a
                      href={destinationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.link}
                    >
                      فتح رابط الوجهة
                    </a>
                  </p>
                ) : ad.link_url ? (
                  <p className={styles.cardMeta} role="note">
                    رابط الوجهة غير صالح؛ تم تعطيل فتحه.
                  </p>
                ) : null}

                {ad.rejected_reason && (
                  <p className={styles.rejection}>
                    <AlertIcon size={14} />
                    {ad.rejected_reason}
                  </p>
                )}

                <p className={styles.dates}>تاريخ الطلب: {formatDate(ad.created_at)}</p>
                {(ad.starts_at || ad.ends_at) && (
                  <p className={styles.dates}>
                    {ad.starts_at && <>بداية العرض: {formatDate(ad.starts_at)} </>}
                    {ad.ends_at && <>— النهاية: {formatDate(ad.ends_at)}</>}
                  </p>
                )}

                {canCancel && (
                  <div className={styles.cardActions}>
                    <button
                      type="button"
                      onClick={() => handleCancel(ad.id, ad.title)}
                      disabled={pending}
                      className={styles.dangerBtn}
                    >
                      <CloseIcon size={14} />
                      <span>حذف الطلب</span>
                    </button>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}
