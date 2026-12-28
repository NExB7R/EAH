'use client'

import { useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { PlusIcon, CloseIcon } from '@/components/icons'
import { requestAd } from './actions'
import type { SlotOption } from '@/lib/data/ads'
import type { ActiveAdSlotPrice } from '@/lib/data/ad-pricing'
import AdCreativePreview from '@/components/ad-creative-preview'
import styles from './ads.module.css'

type Props = {
  slots: SlotOption[]
  durationPrices: ActiveAdSlotPrice[]
  businessName: string
}

export default function RequestForm({ slots, durationPrices, businessName }: Props) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [selectedSlotId, setSelectedSlotId] = useState('')
  const [titleDraft, setTitleDraft] = useState('')
  const [imageUrlDraft, setImageUrlDraft] = useState('')
  const [linkUrlDraft, setLinkUrlDraft] = useState('')
  const [pending, startTransition] = useTransition()
  const formRef = useRef<HTMLFormElement>(null)
  const selectedSlot = slots.find((slot) => slot.id === selectedSlotId) ?? null
  const selectedSlotPrices = durationPrices
    .filter((price) => price.slot_id === selectedSlotId)
    .sort((a, b) => a.duration_days - b.duration_days)

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    const formData = new FormData(event.currentTarget)

    startTransition(async () => {
      let result: Awaited<ReturnType<typeof requestAd>>
      try {
        result = await requestAd(formData)
      } catch {
        setError(
          'تعذر الاتصال بالخادم؛ لم يتم تأكيد إرسال الطلب. راجع قائمة إعلاناتك قبل إعادة المحاولة.',
        )
        return
      }

      if (result.ok) {
        formRef.current?.reset()
        setSelectedSlotId('')
        setTitleDraft('')
        setImageUrlDraft('')
        setLinkUrlDraft('')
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
      {success && (
        <p className={styles.success} role="status">
          {success}
        </p>
      )}
      <button
        type="button"
        onClick={() => {
          if (!open) {
            setError(null)
            setSuccess(null)
          }
          setOpen(!open)
        }}
        className={styles.newBtn}
        aria-expanded={open}
        aria-controls={open ? 'merchant-ad-request-form' : undefined}
      >
        {open ? <CloseIcon size={16} /> : <PlusIcon size={16} />}
        <span>{open ? 'إغلاق نموذج طلب الإعلان' : 'طلب إعلان جديد'}</span>
      </button>

      {open && (
        <form
          id="merchant-ad-request-form"
          ref={formRef}
          onSubmit={handleSubmit}
          className={styles.form}
        >
          <div className={styles.formHead}>
            <div>
              <h3 className={styles.formTitle}>تفاصيل طلب الإعلان</h3>
              <p className={styles.formIntro}>
                املأ البيانات الأساسية، وستراجع الإدارة الطلب قبل التفعيل.
              </p>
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
            <select
              id="ad-slot"
              name="slotId"
              required
              value={selectedSlotId}
              onChange={(event) => setSelectedSlotId(event.target.value)}
            >
              <option value="" disabled>
                اختر مكان الإعلان
              </option>
              {slots.map((slot) => {
                const priceLabel =
                  slot.base_price_egp > 0
                    ? `${slot.base_price_egp.toLocaleString('ar-EG-u-nu-latn')} ج.م / 7 أيام`
                    : 'السعر يؤكد مع الإدارة'

                return (
                  <option key={slot.id} value={slot.id}>
                    {slot.name_ar} — {priceLabel} — سعة قصوى {slot.max_concurrent}
                  </option>
                )
              })}
            </select>
            <span className={styles.fieldHint}>
              السعة القصوى للمكان لا تعني وجود مكان شاغر في كل موعد؛ الإدارة تؤكد الإتاحة عند
              المراجعة.
            </span>
          </div>

          {selectedSlot && (
            <section
              className={styles.pricingSummary}
              aria-label={`أسعار مساحة ${selectedSlot.name_ar}`}
              aria-live="polite"
            >
              <div className={styles.pricingSummaryHead}>
                <strong>أسعار المساحة المختارة</strong>
                <span>للاسترشاد قبل إرسال الطلب</span>
              </div>
              <div className={styles.pricingPrices}>
                {selectedSlot.base_price_egp > 0 ? (
                  <div className={styles.pricingPrice}>
                    <strong>
                      {selectedSlot.base_price_egp.toLocaleString('ar-EG-u-nu-latn')} ج.م
                    </strong>
                    <span>7 أيام</span>
                  </div>
                ) : (
                  <div className={styles.pricingPrice}>
                    <strong>يُحدَّد مع الإدارة</strong>
                    <span>7 أيام</span>
                  </div>
                )}
                {selectedSlotPrices.map((price) => (
                  <div key={price.duration_days} className={styles.pricingPrice}>
                    <strong>{price.price_egp.toLocaleString('ar-EG-u-nu-latn')} ج.م</strong>
                    <span>{price.duration_days} يومًا</span>
                  </div>
                ))}
              </div>
              <p className={styles.pricingDisclaimer}>
                الأسعار المنشورة للاسترشاد؛ هذا الطلب لا يحجز المساحة ولا يثبت المبلغ. الإدارة تؤكد
                توافر الموعد والقيمة النهائية قبل الدفع والتفعيل.
              </p>
            </section>
          )}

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
              value={titleDraft}
              onChange={(event) => setTitleDraft(event.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="ad-img">رابط صورة الإعلان (اختياري)</label>
            <input
              id="ad-img"
              name="imageUrl"
              type="url"
              maxLength={500}
              placeholder="https://..."
              value={imageUrlDraft}
              onChange={(event) => setImageUrlDraft(event.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="ad-link">رابط الوجهة عند الضغط (اختياري)</label>
            <input
              id="ad-link"
              name="linkUrl"
              type="url"
              maxLength={500}
              placeholder="https://..."
              value={linkUrlDraft}
              onChange={(event) => setLinkUrlDraft(event.target.value)}
            />
          </div>

          <AdCreativePreview
            title={titleDraft}
            imageUrl={imageUrlDraft}
            linkUrl={linkUrlDraft}
            businessName={businessName}
            placementName={selectedSlot?.name_ar ?? 'اختر مساحة الإعلان'}
          />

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

          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}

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
