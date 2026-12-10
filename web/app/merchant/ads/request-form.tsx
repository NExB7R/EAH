'use client'

import { useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { PlusIcon, CloseIcon } from '@/components/icons'
import { requestAd } from './actions'
import type { SlotOption } from '@/lib/data/ads'
import styles from './ads.module.css'

type Props = {
  slots: SlotOption[]
}

export default function RequestForm({ slots }: Props) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const formRef = useRef<HTMLFormElement>(null)

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    const formData = new FormData(event.currentTarget)

    startTransition(async () => {
      let result: Awaited<ReturnType<typeof requestAd>>
      try {
        result = await requestAd(formData)
      } catch {
        setError('تعذر الاتصال بالخادم؛ لم يتم تأكيد إرسال الطلب. راجع قائمة إعلاناتك قبل إعادة المحاولة.')
        return
      }

      if (result.ok) {
        formRef.current?.reset()
        setOpen(false)
        setSuccess('تم إرسال طلب الإعلان. تقدر تتابع حالته ومواعيده في القائمة أدناه.')
        router.refresh()
      } else {
        setError(result.error)
      }
    })
  }

  if (slots.length === 0) {
    return (
      <p className={styles.noSlots} role="status">
        لا توجد مساحات إعلانية نشطة للطلب حاليًا. تواصل مع الإدارة للاستفسار عن الإتاحة.
      </p>
    )
  }

  return (
    <>
      {success && <p className={styles.success} role="status">{success}</p>}
      {!open ? (
        <button
          type="button"
          onClick={() => {
            setError(null)
            setSuccess(null)
            setOpen(true)
          }}
          className={styles.newBtn}
          aria-expanded={false}
          aria-controls="merchant-ad-request-form"
        >
          <PlusIcon size={16} />
          <span>طلب إعلان جديد</span>
        </button>
      ) : (
        <form
          id="merchant-ad-request-form"
          ref={formRef}
          onSubmit={handleSubmit}
          className={styles.form}
        >
          <div className={styles.formHead}>
            <div>
              <h3 className={styles.formTitle}>تفاصيل طلب الإعلان</h3>
              <p className={styles.formIntro}>املأ البيانات الأساسية، وستراجع الإدارة الطلب قبل التفعيل.</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className={styles.formClose}
              aria-label="إغلاق النموذج"
            >
              <CloseIcon size={16} />
            </button>
          </div>

          <div className={styles.field}>
            <label htmlFor="ad-slot">مكان الظهور *</label>
            <select id="ad-slot" name="slotId" required defaultValue="">
              <option value="" disabled>اختر مكان الإعلان</option>
              {slots.map((slot) => {
                const priceLabel =
                  slot.base_price_egp > 0
                    ? `${slot.base_price_egp.toLocaleString('ar-EG')} ج.م / 7 أيام`
                    : 'السعر يؤكد مع الإدارة'

                return (
                  <option key={slot.id} value={slot.id}>
                    {slot.name_ar} — {priceLabel} — سعة قصوى {slot.max_concurrent}
                  </option>
                )
              })}
            </select>
            <span className={styles.fieldHint}>
              السعة القصوى للمكان لا تعني وجود مكان شاغر في كل موعد؛ الإدارة تؤكد الإتاحة عند المراجعة.
            </span>
          </div>

          <div className={styles.field}>
            <label htmlFor="ad-title">عنوان الإعلان *</label>
            <input
              id="ad-title"
              name="title"
              type="text"
              required
              minLength={2}
              maxLength={80}
              autoComplete="off"
              placeholder="مثال: عرض خاص لفترة محدودة"
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="ad-img">رابط صورة الإعلان (اختياري)</label>
            <input id="ad-img" name="imageUrl" type="url" maxLength={500} placeholder="https://..." />
          </div>

          <div className={styles.field}>
            <label htmlFor="ad-link">رابط الوجهة عند الضغط (اختياري)</label>
            <input id="ad-link" name="linkUrl" type="url" maxLength={500} placeholder="https://..." />
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="ad-start">موعد بداية مقترح (اختياري)</label>
              <input id="ad-start" name="startsAt" type="datetime-local" />
            </div>
            <div className={styles.field}>
              <label htmlFor="ad-end">موعد نهاية مقترح (اختياري)</label>
              <input id="ad-end" name="endsAt" type="datetime-local" />
            </div>
          </div>

          {error && <p className={styles.error} role="alert">{error}</p>}

          <p className={styles.hint}>
            الإرسال لا يعني الحجز أو التفعيل. الإدارة تراجع المحتوى والموعد، وتتأكد من الدفع يدويًا
            قبل اعتماد الإعلان. لا يوجد دفع إلكتروني أو إحصاءات أداء حاليًا.
          </p>

          <div className={styles.actions}>
            <button type="submit" disabled={pending} className={styles.primaryBtn}>
              {pending ? 'جاري إرسال الطلب...' : 'إرسال للمراجعة'}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              disabled={pending}
              className={styles.secondaryBtn}
            >
              إلغاء
            </button>
          </div>
        </form>
      )}
    </>
  )
}
