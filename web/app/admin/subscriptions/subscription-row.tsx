'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircleIcon, CloseIcon, CrownGoldIcon } from '@/components/icons'
import {
  approveSubscription,
  rejectSubscription,
  extendSubscription,
  cancelSubscription,
} from './actions'
import styles from './subscriptions.module.css'

type Row = {
  id: string
  status: string
  is_trial: boolean
  starts_at: string | null
  expires_at: string | null
  is_expired: boolean
  is_permanent_basic: boolean
  plan: { code: string; name_ar: string; price_egp: number; duration_days: number } | null
  business: { name: string; slug: string } | null
}

const STATUS_LABEL: Record<string, { label: string; tone: string }> = {
  pending: { label: 'معلّق', tone: 'pending' },
  trial: { label: 'تجربة', tone: 'trial' },
  active: { label: 'نشط', tone: 'active' },
  expired: { label: 'منتهي', tone: 'expired' },
  cancelled: { label: 'ملغي', tone: 'cancelled' },
}

export default function SubscriptionRow({ sub }: { sub: Row }) {
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [showReject, setShowReject] = useState(false)
  const [days, setDays] = useState(String(sub.plan?.duration_days ?? 30))
  const router = useRouter()

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) => {
    setError(null)
    startTransition(async () => {
      const res = await fn()
      if (!res.ok) setError(res.error ?? 'فشل')
      else router.refresh()
    })
  }

  const handleApprove = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    run(() => approveSubscription(sub.id, fd))
  }

  const handleReject = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    startTransition(async () => {
      const res = await rejectSubscription(sub.id, fd)
      if (res.ok) {
        setShowReject(false)
        router.refresh()
      } else {
        setError(res.error)
      }
    })
  }

  const meta =
    (sub.is_expired ? STATUS_LABEL.expired : STATUS_LABEL[sub.status]) ?? {
      label: sub.status,
      tone: 'pending',
    }
  const expires = sub.is_permanent_basic
    ? 'دائم'
    : sub.expires_at
      ? new Date(sub.expires_at).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })
      : 'غير متاح'
  const isPending = sub.status === 'pending'
  const paidActive =
    sub.status === 'active' &&
    !sub.is_trial &&
    !sub.is_expired &&
    !sub.is_permanent_basic &&
    Number(sub.plan?.price_egp ?? 0) > 0 &&
    !!sub.expires_at
  const timedTrial =
    sub.status === 'trial' &&
    sub.is_trial &&
    !sub.is_expired &&
    Number(sub.plan?.price_egp ?? 0) > 0 &&
    !!sub.expires_at

  return (
    <div className={styles.row}>
      <div className={styles.icon}>
        <CrownGoldIcon size={20} />
      </div>
      <div className={styles.body}>
        <div className={styles.name}>{sub.business?.name ?? '—'}</div>
        <div className={styles.meta}>
          <span>{sub.plan?.name_ar ?? '—'}</span>
          <span className={styles.dot}>·</span>
          <span>{sub.plan?.price_egp ?? 0} ج.م</span>
          <span className={styles.dot}>·</span>
          <span>ينتهي: {expires}</span>
        </div>

        {error && <div className={styles.error}>{error}</div>}

        {showReject ? (
          <form onSubmit={handleReject} className={styles.rejectForm}>
            <textarea
              name="reason"
              required
              minLength={5}
              maxLength={300}
              rows={2}
              placeholder="سبب الرفض..."
              className={styles.rejectInput}
              dir="rtl"
            />
            <div className={styles.rejectActions}>
              <button type="submit" disabled={pending} className={styles.dangerBtn}>
                تأكيد الرفض
              </button>
              <button
                type="button"
                onClick={() => setShowReject(false)}
                disabled={pending}
                className={styles.cancelBtn}
              >
                إلغاء
              </button>
            </div>
          </form>
        ) : (
          <div className={styles.actions}>
            {isPending && (
              <form onSubmit={handleApprove} className={styles.approveForm}>
                <label className={styles.checkLabel}>
                  <span>مدة الاشتراك (بالأيام)</span>
                  <input
                    type="number"
                    name="days"
                    min={1}
                    max={730}
                    value={days}
                    onChange={(event) => setDays(event.target.value)}
                    className={styles.daysInput}
                  />
                </label>
                <button type="submit" disabled={pending} className={styles.okBtn}>
                  <CheckCircleIcon size={14} />
                  <span>تفعيل</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowReject(true)}
                  disabled={pending}
                  className={styles.dangerBtn}
                >
                  <CloseIcon size={14} />
                  <span>رفض</span>
                </button>
              </form>
            )}

            {paidActive && (
              <button
                type="button"
                onClick={() => run(() => extendSubscription(sub.id, 30))}
                disabled={pending}
                className={styles.okBtn}
              >
                تمديد الاشتراك 30 يومًا
              </button>
            )}

            {(paidActive || timedTrial) && (
              <button
                type="button"
                onClick={() => {
                  if (confirm('إلغاء الاشتراك؟')) run(() => cancelSubscription(sub.id))
                }}
                disabled={pending}
                className={styles.dangerBtn}
              >
                إلغاء
              </button>
            )}
          </div>
        )}
      </div>
      <span className={`${styles.status} ${styles[meta.tone]}`}>
        {sub.is_trial && '✨ '}
        {meta.label}
      </span>
    </div>
  )
}
