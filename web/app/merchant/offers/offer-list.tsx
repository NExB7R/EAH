'use client'

import { useMemo, useState, useTransition } from 'react'
import { CloseIcon, GiftIcon, SearchIcon } from '@/components/icons'
import { deleteOffer, toggleOfferPublish } from './actions'
import type { MerchantOffer } from '@/lib/data/merchant'
import styles from './offers.module.css'
import motionStyles from './offers-motion.module.css'

type Props = {
  offers: MerchantOffer[]
}

type FilterKey = 'all' | 'published' | 'draft' | 'expired'
type Feedback = { kind: 'success' | 'error'; message: string }

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'الكل' },
  { key: 'published', label: 'منشور' },
  { key: 'draft', label: 'مسودة' },
  { key: 'expired', label: 'منتهي' },
]

export default function OfferList({ offers }: Props) {
  const [pending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [filter, setFilter] = useState<FilterKey>('all')
  const [q, setQ] = useState('')
  const [removedIds, setRemovedIds] = useState<Set<string>>(new Set())
  const [now] = useState(() => Date.now())

  const visible = useMemo(
    () => offers.filter((offer) => !removedIds.has(offer.id)),
    [offers, removedIds],
  )

  const stats = useMemo(() => {
    let published = 0
    let draft = 0
    let expired = 0

    for (const offer of visible) {
      const isExpired = offer.ends_at ? new Date(offer.ends_at).getTime() < now : false
      if (isExpired) expired += 1
      else if (offer.is_published) published += 1
      else draft += 1
    }

    return { total: visible.length, published, draft, expired }
  }, [visible, now])

  const filtered = useMemo(() => {
    let result = visible

    if (filter === 'published') {
      result = result.filter(
        (offer) =>
          offer.is_published && !(offer.ends_at && new Date(offer.ends_at).getTime() < now),
      )
    } else if (filter === 'draft') {
      result = result.filter(
        (offer) =>
          !offer.is_published && !(offer.ends_at && new Date(offer.ends_at).getTime() < now),
      )
    } else if (filter === 'expired') {
      result = result.filter(
        (offer) => Boolean(offer.ends_at && new Date(offer.ends_at).getTime() < now),
      )
    }

    const query = q.trim().toLocaleLowerCase('ar-EG')
    if (query) {
      result = result.filter(
        (offer) =>
          offer.title.toLocaleLowerCase('ar-EG').includes(query) ||
          (offer.description ?? '').toLocaleLowerCase('ar-EG').includes(query),
      )
    }

    return result
  }, [visible, filter, q, now])

  const resetFilters = () => {
    setFilter('all')
    setQ('')
  }

  const handleToggle = (id: string, isPublished: boolean) => {
    const nextPublished = !isPublished
    setFeedback(null)

    startTransition(async () => {
      try {
        const result = await toggleOfferPublish(id, nextPublished)
        if (result.ok) {
          setFeedback({
            kind: 'success',
            message: nextPublished ? 'تم نشر العرض' : 'تم إيقاف نشر العرض',
          })
        } else {
          setFeedback({ kind: 'error', message: result.error })
        }
      } catch {
        setFeedback({
          kind: 'error',
          message: nextPublished
            ? 'تعذر نشر العرض حالياً. حاول مرة تانية.'
            : 'تعذر إيقاف نشر العرض حالياً. حاول مرة تانية.',
        })
      }
    })
  }

  const handleDelete = (id: string) => {
    if (!window.confirm('متأكد من حذف العرض نهائياً؟')) return

    setFeedback(null)
    setRemovedIds((previous) => new Set([...previous, id]))

    startTransition(async () => {
      try {
        const result = await deleteOffer(id)
        if (result.ok) {
          setFeedback({ kind: 'success', message: 'تم حذف العرض' })
        } else {
          setRemovedIds((previous) => {
            const next = new Set(previous)
            next.delete(id)
            return next
          })
          setFeedback({ kind: 'error', message: result.error })
        }
      } catch {
        setRemovedIds((previous) => {
          const next = new Set(previous)
          next.delete(id)
          return next
        })
        setFeedback({
          kind: 'error',
          message: 'تعذر حذف العرض حالياً. رجّعنا العرض لقائمتك؛ حاول مرة تانية.',
        })
      }
    })
  }

  return (
    <>
      <div
        className={styles.statsGrid + ' ' + motionStyles.statsScene}
        data-eah-scene="offers-stats"
        aria-label="ملخص العروض"
      >
        <div className={styles.statCard}>
          <span className={styles.statValue}>{stats.total.toLocaleString('ar-EG')}</span>
          <span className={styles.statLabel}>إجمالي العروض</span>
        </div>
        <div className={styles.statCard + ' ' + styles.statOk}>
          <span className={styles.statValue}>{stats.published.toLocaleString('ar-EG')}</span>
          <span className={styles.statLabel}>منشور</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statValue}>{stats.draft.toLocaleString('ar-EG')}</span>
          <span className={styles.statLabel}>مسودة</span>
        </div>
        <div className={styles.statCard + ' ' + (stats.expired > 0 ? styles.statWarn : '')}>
          <span className={styles.statValue}>{stats.expired.toLocaleString('ar-EG')}</span>
          <span className={styles.statLabel}>منتهي</span>
        </div>
      </div>

      <div
        className={styles.searchWrap + ' ' + motionStyles.searchScene}
        data-eah-scene="offers-search"
        role="search"
        aria-label="البحث في العروض"
      >
        <span className={styles.searchIcon} aria-hidden="true">
          <SearchIcon size={16} />
        </span>
        <input
          type="text"
          value={q}
          onChange={(event) => setQ(event.target.value)}
          placeholder="ابحث بعنوان العرض أو تفاصيله..."
          aria-label="البحث في العروض"
          className={styles.searchInput}
          dir="rtl"
        />
        {q && (
          <button
            type="button"
            onClick={() => setQ('')}
            className={styles.searchClear}
            aria-label="مسح البحث"
            disabled={pending}
          >
            <CloseIcon size={14} />
          </button>
        )}
      </div>

      <div
        className={styles.filterTabs + ' ' + motionStyles.filtersScene}
        data-eah-scene="offers-filters"
        role="group"
        aria-label="تصفية العروض"
      >
        {FILTERS.map((item) => {
          const count =
            item.key === 'all'
              ? stats.total
              : item.key === 'published'
                ? stats.published
                : item.key === 'draft'
                  ? stats.draft
                  : stats.expired

          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              disabled={pending}
              aria-pressed={filter === item.key}
              className={
                styles.filterTab + ' ' + (filter === item.key ? styles.filterTabActive : '')
              }
            >
              {item.label}
              <span className={styles.filterCount}>{count.toLocaleString('ar-EG')}</span>
            </button>
          )
        })}
      </div>

      {feedback && (
        <p
          className={
            styles.msg +
            ' ' +
            motionStyles.feedbackScene +
            ' ' +
            (feedback.kind === 'error' ? styles.msgError : '')
          }
          data-eah-scene="offers-action-feedback"
          role={feedback.kind === 'success' ? 'status' : 'alert'}
          aria-label="حالة العملية"
          aria-live={feedback.kind === 'success' ? 'polite' : 'assertive'}
        >
          {feedback.message}
        </p>
      )}

      <div
        className={styles.resultSummary + ' ' + motionStyles.countScene}
        data-eah-scene="offers-count"
        role="status"
        aria-label="عدد النتائج"
        aria-live="polite"
      >
        {filtered.length.toLocaleString('ar-EG')} من {visible.length.toLocaleString('ar-EG')} عرض
      </div>

      {filtered.length === 0 ? (
        <div
          className={styles.emptyFiltered + ' ' + motionStyles.filteredEmptyScene}
          data-eah-scene="offers-filtered-empty"
          role="region"
          aria-label="لا توجد عروض مطابقة"
        >
          <GiftIcon size={26} />
          <p>
            {visible.length === 0
              ? 'مفيش عروض لسه'
              : 'مفيش عروض مطابقة للبحث أو الفلتر الحالي'}
          </p>
          {visible.length > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className={styles.emptyReset}
              disabled={pending}
            >
              عرض كل العروض
            </button>
          )}
        </div>
      ) : (
        <div className={styles.list + ' ' + motionStyles.offerQueueScene} data-eah-scene="offers-results">
          {filtered.map((offer) => {
            const expired = offer.ends_at
              ? new Date(offer.ends_at).getTime() < now
              : false
            const endLabel = offer.ends_at
              ? new Date(offer.ends_at).toLocaleDateString('ar-EG', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })
              : '—'
            const statusLabel = expired
              ? 'منتهي'
              : offer.is_published
                ? 'منشور'
                : 'مسودة'
            const toggleDisabled = pending || (expired && !offer.is_published)

            return (
              <article
                key={offer.id}
                className={
                  styles.card +
                  ' ' +
                  (!offer.is_published ? styles.cardDraft : '') +
                  ' ' +
                  (expired ? styles.cardExpired : '')
                }
                aria-busy={pending}
              >
                <div className={styles.cardBody}>
                  <div className={styles.cardHead}>
                    <span className={styles.cardState}>
                      <span
                        className={
                          styles.statusDot +
                          ' ' +
                          (offer.is_published && !expired ? styles.dotOn : styles.dotOff)
                        }
                        aria-hidden="true"
                      />
                      <span>{statusLabel}</span>
                    </span>
                    <h3 className={styles.cardTitle}>{offer.title}</h3>
                  </div>
                  {offer.description && <p className={styles.cardDesc}>{offer.description}</p>}
                  <div className={styles.cardMeta}>
                    <span>
                      <GiftIcon size={12} />
                      ينتهي: <time dateTime={offer.ends_at ?? undefined}>{endLabel}</time>
                    </span>
                    {offer.price != null && (
                      <span>
                        السعر: {Number(offer.price).toLocaleString('ar-EG')} ج.م
                      </span>
                    )}
                  </div>
                </div>
                <div className={styles.cardActions} role="group" aria-label={'إجراءات العرض ' + offer.title}>
                  <button
                    type="button"
                    onClick={() => handleToggle(offer.id, offer.is_published)}
                    disabled={toggleDisabled}
                    className={offer.is_published ? styles.btnWarn : styles.btnOk}
                    aria-label={
                      (offer.is_published ? 'إيقاف نشر العرض ' : 'نشر العرض ') + offer.title
                    }
                    title={expired && !offer.is_published ? 'العرض منتهي ولا يمكن إعادة نشره' : undefined}
                  >
                    {offer.is_published ? 'إيقاف النشر' : 'نشر العرض'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(offer.id)}
                    disabled={pending}
                    className={styles.btnDanger}
                    aria-label={'حذف العرض ' + offer.title}
                  >
                    حذف
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}
