'use client'

import { useId, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ClockIcon,
  AlertIcon,
  CloseIcon,
  ExternalLinkIcon,
  PhoneIcon,
  WhatsAppIcon,
  CheckCircleIcon,
} from '@/components/icons'
import { adminCancelOrder, adminExtendEta } from './actions'
import styles from './orders.module.css'
import OrderAttachments from '@/components/order-attachments'
import type { OrderAttachmentPreview } from '@/lib/types/order-attachments'

type Order = {
  id: string
  order_code: string
  status: string
  items: string | null
  notes: string | null
  customer_name: string | null
  customer_phone: string | null
  created_at: string
  expected_delivery_at: string | null
  payment_method: string | null
  attachments: OrderAttachmentPreview[]
  business_name: string
  business_slug: string
  business_id: string
}

const STATUS_LABEL: Record<string, string> = {
  sent: 'جديد',
  seen: 'شافه',
  accepted: 'اتأكد',
  rejected: 'اترفض',
  preparing: 'بيتحضّر',
  on_way: 'في الطريق',
  delivered: 'اتسلّم',
  cancelled: 'اتلغى',
  expired: 'فات الوقت',
}

const STATUS_TONE: Record<string, string> = {
  sent: 'pending',
  seen: 'pending',
  accepted: 'ok',
  preparing: 'go',
  on_way: 'go',
  delivered: 'done',
  rejected: 'warn',
  cancelled: 'warn',
  expired: 'muted',
}

const PAYMENT_LABEL: Record<string, string> = {
  cash: 'عند الاستلام',
  instapay: 'InstaPay',
  wallet: 'محفظة',
}

export default function AdminOrderCard({ order }: { order: Order }) {
  const router = useRouter()
  const cardId = useId()
  const [pending, startTransition] = useTransition()
  const [showCancel, setShowCancel] = useState(false)
  const [showExtend, setShowExtend] = useState(false)
  const [reason, setReason] = useState('')
  const [minutes, setMinutes] = useState(15)
  const [error, setError] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)

  const isFinal = ['delivered', 'cancelled', 'rejected', 'expired'].includes(order.status)
  const tone = STATUS_TONE[order.status] ?? 'pending'
  const statusLabel = STATUS_LABEL[order.status] ?? order.status

  const date = new Date(order.created_at).toLocaleString('ar-EG', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })

  const etaLabel = order.expected_delivery_at
    ? new Date(order.expected_delivery_at).toLocaleTimeString('ar-EG', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null

  const doCancel = () => {
    setError(null)
    setMsg(null)
    startTransition(async () => {
      try {
        const res = await adminCancelOrder(order.id, reason)
        if (res.ok) {
          setShowCancel(false)
          setReason('')
          setMsg('تم الإلغاء')
          router.refresh()
        } else {
          setError(res.error)
        }
      } catch {
        setError('تعذر تنفيذ الإلغاء حالياً. حاول مرة تانية.')
      }
    })
  }

  const doExtend = () => {
    setError(null)
    setMsg(null)
    startTransition(async () => {
      try {
        const res = await adminExtendEta(order.id, minutes)
        if (res.ok) {
          setShowExtend(false)
          setMsg('تم التمديد ' + minutes + ' دقيقة')
          router.refresh()
        } else {
          setError(res.error)
        }
      } catch {
        setError('تعذر تمديد وقت التسليم حالياً. حاول مرة تانية.')
      }
    })
  }

  const openCancel = () => {
    setError(null)
    setMsg(null)
    setShowExtend(false)
    setShowCancel(true)
  }

  const openExtend = () => {
    setError(null)
    setMsg(null)
    setShowCancel(false)
    setShowExtend(true)
  }

  const handleWhatsapp = () => {
    if (!order.customer_phone) return
    const phone = order.customer_phone.replace(/^0/, '20')
    window.open('https://wa.me/' + phone, '_blank', 'noopener,noreferrer')
  }

  return (
    <article className={styles.card} aria-labelledby={cardId + '-order-code'} aria-busy={pending}>
      <div className={styles.cardHead}>
        <div className={styles.headLeft}>
          <span className={`${styles.status} ${styles[tone]}`} aria-label={'حالة الطلب: ' + statusLabel}>
            {statusLabel}
          </span>
          <code className={styles.code} id={cardId + '-order-code'} dir="ltr">
            #{order.order_code}
          </code>
        </div>
        <time className={styles.date} dateTime={order.created_at}>
          {date}
        </time>
      </div>

      <div className={styles.cardBody}>
        <Link
          href={'/admin/businesses/' + order.business_id}
          prefetch={false}
          className={styles.bizLink}
          aria-label={'عرض النشاط ' + order.business_name}
        >
          <span>{order.business_name}</span>
          <ExternalLinkIcon size={10} aria-hidden="true" />
        </Link>

        <p className={styles.customerName}>{order.customer_name ?? '—'}</p>
        {order.customer_phone && (
          <a
            href={'tel:' + order.customer_phone}
            className={styles.customerPhone}
            dir="ltr"
            aria-label={'الاتصال بالمستخدم ' + (order.customer_name ?? '')}
          >
            {order.customer_phone}
          </a>
        )}

        {order.items && <p className={styles.items}>{order.items}</p>}
        {order.notes && <p className={styles.notes}>ملاحظات: {order.notes}</p>}

        <OrderAttachments orderId={order.id} attachments={order.attachments} />

        <div className={styles.metaRow}>
          {etaLabel && !isFinal && (
            <span className={styles.metaChip}>
              <ClockIcon size={11} aria-hidden="true" />
              هيوصل {etaLabel}
            </span>
          )}
          {order.payment_method && (
            <span className={styles.metaChip}>
              {PAYMENT_LABEL[order.payment_method] ?? order.payment_method}
            </span>
          )}
        </div>
      </div>

      {msg && (
        <div className={styles.successMsg} role="status" aria-live="polite" aria-atomic="true">
          <CheckCircleIcon size={12} aria-hidden="true" />
          <span>{msg}</span>
        </div>
      )}

      {error && (
        <div
          className={styles.errorMsg}
          id={cardId + '-error'}
          role="alert"
          aria-live="assertive"
          aria-atomic="true"
        >
          <AlertIcon size={12} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {!isFinal && (
        <div className={styles.cardActions} role="group" aria-label="إجراءات الطلب">
          {order.customer_phone && (
            <>
              <button
                type="button"
                onClick={handleWhatsapp}
                className={styles.actionBtn}
                aria-label={'فتح واتساب مع ' + (order.customer_name ?? 'المستخدم')}
                disabled={pending}
              >
                <WhatsAppIcon size={14} aria-hidden="true" />
              </button>
              <a
                href={'tel:' + order.customer_phone}
                className={styles.actionBtn}
                aria-label={'اتصال بالمستخدم ' + (order.customer_name ?? '')}
              >
                <PhoneIcon size={14} aria-hidden="true" />
              </a>
            </>
          )}
          <button
            type="button"
            onClick={openExtend}
            disabled={pending}
            className={styles.extendBtn}
          >
            <ClockIcon size={12} aria-hidden="true" />
            <span>تمديد</span>
          </button>
          <button
            type="button"
            onClick={openCancel}
            disabled={pending}
            className={styles.cancelBtn}
          >
            <CloseIcon size={12} aria-hidden="true" />
            <span>إلغاء</span>
          </button>
        </div>
      )}

      {showCancel && (
        <div className={styles.inlinePanel} role="group" aria-label="إلغاء الطلب">
          <label className={styles.panelLabel} htmlFor={cardId + '-cancel-reason'}>
            سبب إلغاء الطلب
          </label>
          <textarea
            id={cardId + '-cancel-reason'}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value)
              if (error) setError(null)
            }}
            maxLength={300}
            minLength={3}
            required
            disabled={pending}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? cardId + '-error' : undefined}
            rows={2}
            placeholder="اكتب سبباً واضحاً للإلغاء..."
            className={styles.textarea}
            dir="rtl"
          />
          <div className={styles.panelActions}>
            <button
              type="button"
              onClick={doCancel}
              disabled={pending || reason.trim().length < 3}
              className={styles.dangerBtn}
            >
              {pending ? 'جارٍ التأكيد...' : 'تأكيد الإلغاء'}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowCancel(false)
                setReason('')
                setError(null)
              }}
              disabled={pending}
              className={styles.ghostBtn}
            >
              رجوع
            </button>
          </div>
        </div>
      )}

      {showExtend && (
        <div className={styles.inlinePanel} role="group" aria-label="تمديد وقت التسليم">
          <span className={styles.panelLabel}>أضف دقائق لوقت التسليم</span>
          <div className={styles.extendsRow} role="group" aria-label="مدة التمديد">
            {[10, 15, 30, 60].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMinutes(m)}
                disabled={pending}
                className={`${styles.chipBtn} ${minutes === m ? styles.chipActive : ''}`}
                aria-pressed={minutes === m}
              >
                +{m}
              </button>
            ))}
          </div>
          <div className={styles.panelActions}>
            <button
              type="button"
              onClick={doExtend}
              disabled={pending}
              className={styles.primaryBtn}
            >
              {pending ? 'جارٍ التمديد...' : 'تمديد ' + minutes + ' دقيقة'}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowExtend(false)
                setError(null)
              }}
              disabled={pending}
              className={styles.ghostBtn}
            >
              رجوع
            </button>
          </div>
        </div>
      )}
    </article>
  )
}
