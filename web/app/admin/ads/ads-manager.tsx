'use client'

import { useState, useTransition } from 'react'
import { AlertIcon, CheckIcon, CloseIcon } from '@/components/icons'
import type { AdminAd } from '@/lib/data/ads'
import { normalizePublicContactUrl } from '@/lib/data/public-contacts'
import AdCreativePreview from '@/components/ad-creative-preview'
import { approveAd, deleteAd, pauseAd, rejectAd, resumeAd } from './actions'
import styles from './ads.module.css'

type Props = {
  ads: AdminAd[]
}

const STATUS_LABEL: Record<AdminAd['status'], string> = {
  pending: 'بانتظار الموافقة',
  rejected: 'مرفوض',
  active: 'نشط',
  expired: 'منتهي',
  paused: 'متوقف',
}

const STATUS_TONE: Record<AdminAd['status'], string> = {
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
  return date.toLocaleDateString('ar-EG-u-nu-latn', {
    timeZone: 'Africa/Cairo',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function formatDateTimeInput(iso: string | null): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (!Number.isFinite(date.getTime())) return ''

  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Cairo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? ''
  return `${value('year')}-${value('month')}-${value('day')}T${value('hour')}:${value('minute')}`
}

function formatDateTime(iso: string | null): string {
  if (!iso) return 'غير محدد'
  const date = new Date(iso)
  if (!Number.isFinite(date.getTime())) return 'غير صالح'
  return date.toLocaleString('ar-EG-u-nu-latn', {
    timeZone: 'Africa/Cairo',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function AdsManager({ ads }: Props) {
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const [rejectingId, setRejectingId] = useState<string | null>(null)

  const run = (action: () => Promise<{ ok: boolean; error?: string }>) => {
    setError(null)
    startTransition(async () => {
      try {
        const result = await action()
        if (!result.ok) setError(result.error ?? 'تعذر تنفيذ الإجراء.')
      } catch {
        setError(
          'تعذر الاتصال بالخادم؛ لم يتم تأكيد تنفيذ الإجراء. حدّث الصفحة وتحقق من الحالة قبل إعادة المحاولة.',
        )
      }
    })
  }

  const handleApprove = (event: React.FormEvent<HTMLFormElement>, id: string) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    setError(null)
    run(() => approveAd(id, formData))
  }

  const handleReject = (event: React.FormEvent<HTMLFormElement>, id: string) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const reason = String(formData.get('reason') ?? '').trim()
    setError(null)
    startTransition(async () => {
      try {
        const result = await rejectAd(id, reason)
        if (!result.ok) {
          setError(result.error ?? 'تعذر رفض الإعلان.')
        } else {
          setRejectingId(null)
        }
      } catch {
        setError(
          'تعذر الاتصال بالخادم؛ لم يتم تأكيد رفض الإعلان. حدّث الصفحة وتحقق من الحالة قبل إعادة المحاولة.',
        )
      }
    })
  }

  const handlePause = (id: string) => run(() => pauseAd(id))
  const handleResume = (event: React.FormEvent<HTMLFormElement>, id: string) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    run(() => resumeAd(id, formData))
  }

  const handleDelete = (id: string, title: string) => {
    if (!confirm(`تأكيد حذف الإعلان "${title}"؟`)) return
    run(() => deleteAd(id))
  }

  if (ads.length === 0) return <p className={styles.emptyAds}>مفيش إعلانات لسه</p>

  return (
    <div className={styles.adsList}>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      <p className={styles.adStatsNotice} role="note">
        قياس مرات الظهور والنقرات غير متاح بعد؛ لا تستخدم حقول impressions و clicks كتقارير أداء.
      </p>

      {ads.map((ad) => {
        const tone = STATUS_TONE[ad.status]
        const statusLabel = STATUS_LABEL[ad.status]
        const statusTone = tone
        const imageUrl = normalizePublicContactUrl(ad.image_url)
        const destinationUrl = normalizePublicContactUrl(ad.link_url)
        const startsId = `ad-start-${ad.id}`
        const endsId = `ad-end-${ad.id}`
        const resumeStartsId = `ad-resume-start-${ad.id}`
        const resumeEndsId = `ad-resume-end-${ad.id}`

        return (
          <article key={ad.id} className={`${styles.adCard} ${pending ? styles.pending : ''}`}>
            <div className={styles.adHead}>
              <span className={styles.slotBadge}>{ad.slot_name}</span>
              <span className={`${styles.status} ${styles[statusTone]}`}>{statusLabel}</span>
            </div>

            <h3 className={styles.adTitle}>{ad.title}</h3>
            <p className={styles.adBiz}>
              {ad.business_name} — تاريخ الطلب: {formatDate(ad.created_at)}
            </p>

            <AdCreativePreview
              title={ad.title}
              imageUrl={ad.image_url}
              linkUrl={ad.link_url}
              businessName={ad.business_name}
              placementName={ad.slot_name}
              showTitle={false}
            />

            {(ad.starts_at || ad.ends_at) && (
              <p className={styles.adSchedule}>
                موعد العرض: {formatDateTime(ad.starts_at)} — {formatDateTime(ad.ends_at)}
              </p>
            )}

            {imageUrl ? (
              <p className={styles.adMeta}>
                <a
                  href={imageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.link}
                >
                  فتح صورة الإعلان
                </a>
              </p>
            ) : ad.image_url ? (
              <p className={styles.adMeta} role="note">
                رابط صورة الإعلان غير صالح؛ تم تعطيل فتحه.
              </p>
            ) : null}

            {destinationUrl ? (
              <p className={styles.adMeta}>
                <a
                  href={destinationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.link}
                >
                  معاينة رابط الوجهة
                </a>
              </p>
            ) : ad.link_url ? (
              <p className={styles.adMeta} role="note">
                رابط الوجهة غير صالح؛ تم تعطيل فتحه.
              </p>
            ) : null}

            {ad.rejected_reason && (
              <p className={styles.rejection}>
                <AlertIcon size={14} />
                {ad.rejected_reason}
              </p>
            )}

            {ad.status === 'pending' && (
              <div className={styles.moderationPanel}>
                <div>
                  <h4 className={styles.moderationTitle}>مراجعة الطلب واعتماد الموعد</h4>
                  <p className={styles.moderationHint}>
                    المواعيد المحفوظة من صاحب النشاط تظهر تلقائيًا. غيّرها فقط عند الاتفاق على موعد
                    آخر.
                  </p>
                </div>

                <form
                  onSubmit={(event) => handleApprove(event, ad.id)}
                  className={styles.approvalForm}
                >
                  <div className={styles.approvalFields}>
                    <div className={styles.approvalField}>
                      <label htmlFor={startsId}>بداية العرض — بتوقيت القاهرة</label>
                      <input
                        id={startsId}
                        name="startsAt"
                        type="datetime-local"
                        defaultValue={formatDateTimeInput(ad.starts_at)}
                      />
                    </div>
                    <div className={styles.approvalField}>
                      <label htmlFor={endsId}>نهاية العرض — اختيارية</label>
                      <input
                        id={endsId}
                        name="endsAt"
                        type="datetime-local"
                        defaultValue={formatDateTimeInput(ad.ends_at)}
                      />
                    </div>
                  </div>

                  <label className={styles.paymentConfirm}>
                    <input type="checkbox" name="paymentConfirmed" value="true" required />
                    <span>أؤكد أنني راجعت إثبات الدفع وتأكدت من استلام المبلغ يدويًا.</span>
                  </label>

                  <button type="submit" disabled={pending} className={styles.okBtn}>
                    <CheckIcon size={14} />
                    <span>{pending ? 'جارٍ الاعتماد...' : 'اعتماد الإعلان وتفعيله'}</span>
                  </button>
                </form>

                {rejectingId === ad.id ? (
                  <form
                    onSubmit={(event) => handleReject(event, ad.id)}
                    className={styles.rejectForm}
                  >
                    <label htmlFor={`ad-reason-${ad.id}`}>سبب الرفض (سيظهر لصاحب النشاط)</label>
                    <textarea
                      id={`ad-reason-${ad.id}`}
                      name="reason"
                      minLength={8}
                      maxLength={300}
                      rows={3}
                      required
                      placeholder="اكتب سببًا واضحًا وما المطلوب تعديله..."
                    />
                    <div className={styles.adActions}>
                      <button type="submit" disabled={pending} className={styles.dangerBtn}>
                        <CloseIcon size={14} />
                        تأكيد الرفض
                      </button>
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => setRejectingId(null)}
                        className={styles.mutedBtn}
                      >
                        إلغاء
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className={styles.adActions}>
                    <button
                      type="button"
                      onClick={() => setRejectingId(ad.id)}
                      disabled={pending}
                      className={styles.dangerBtn}
                    >
                      <CloseIcon size={14} />
                      رفض مع توضيح السبب
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className={styles.adActions}>
              {ad.status === 'active' && (
                <button
                  type="button"
                  onClick={() => handlePause(ad.id)}
                  disabled={pending}
                  className={styles.mutedBtn}
                >
                  إيقاف الإعلان
                </button>
              )}

              {ad.status === 'paused' && (
                <form
                  onSubmit={(event) => handleResume(event, ad.id)}
                  className={styles.approvalForm}
                >
                  <div className={styles.approvalFields}>
                    <div className={styles.approvalField}>
                      <label htmlFor={resumeStartsId}>بداية العرض — بتوقيت القاهرة</label>
                      <input
                        id={resumeStartsId}
                        name="startsAt"
                        type="datetime-local"
                        defaultValue={formatDateTimeInput(ad.starts_at)}
                      />
                    </div>
                    <div className={styles.approvalField}>
                      <label htmlFor={resumeEndsId}>نهاية العرض — اختيارية</label>
                      <input
                        id={resumeEndsId}
                        name="endsAt"
                        type="datetime-local"
                        defaultValue={formatDateTimeInput(ad.ends_at)}
                      />
                    </div>
                  </div>
                  <p className={styles.moderationHint}>
                    المواعيد الحالية محفوظة. حدّثها عند الحاجة؛ لا يمكن استئناف إعلان انتهى موعده.
                  </p>
                  <button type="submit" disabled={pending} className={styles.okBtn}>
                    <CheckIcon size={14} />
                    <span>{pending ? 'جارٍ إعادة الجدولة...' : 'إعادة الجدولة والاستئناف'}</span>
                  </button>
                </form>
              )}

              {(ad.status === 'rejected' || ad.status === 'expired') && (
                <button
                  type="button"
                  onClick={() => handleDelete(ad.id, ad.title)}
                  disabled={pending}
                  className={styles.dangerBtn}
                >
                  <CloseIcon size={14} />
                  حذف
                </button>
              )}
            </div>
          </article>
        )
      })}
    </div>
  )
}
