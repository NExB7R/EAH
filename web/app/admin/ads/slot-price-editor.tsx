'use client'

import { useState, useTransition } from 'react'
import { CheckIcon, AlertIcon } from '@/components/icons'
import type { SlotOption } from '@/lib/data/ads'
import type { AdminAdSlotPrice } from '@/lib/data/ad-pricing'
import { getAdSlotPlacement } from '@/lib/ads/placements'
import { updateAdSlotBasePrice, updateAdSlotDurationPrice } from './actions'
import styles from './ads.module.css'

type Props = {
  slot: SlotOption
  liveAdsCount: number
  durationPrices: AdminAdSlotPrice[]
  durationPricingAvailable: boolean
}

type DurationDraft = {
  durationDays: number
  value: string
  savedPrice: number | null
  reviewedAt: string | null
  isActive: boolean
}

const DURATION_DAYS = [14, 30, 90] as const

export default function SlotPriceEditor({
  slot,
  liveAdsCount,
  durationPrices,
  durationPricingAvailable,
}: Props) {
  const [price, setPrice] = useState(String(slot.base_price_egp))
  const [savedPrice, setSavedPrice] = useState(slot.base_price_egp)
  const [reviewNote, setReviewNote] = useState('')
  const [feedback, setFeedback] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const [durationFeedback, setDurationFeedback] = useState<string | null>(null)
  const [durationFailed, setDurationFailed] = useState(false)
  const [durationDrafts, setDurationDrafts] = useState<DurationDraft[]>(() =>
    DURATION_DAYS.map((durationDays) => {
      const existing = durationPrices.find((row) => row.duration_days === durationDays)
      return {
        durationDays,
        value: existing ? String(existing.price_egp) : '',
        savedPrice: existing ? existing.price_egp : null,
        reviewedAt: existing?.reviewed_at ?? null,
        isActive: existing?.is_active ?? false,
      }
    }),
  )
  const [pending, startTransition] = useTransition()
  const placement = getAdSlotPlacement(slot.code)

  const saveBasePrice = () => {
    const nextPrice = Number(price)
    if (!Number.isFinite(nextPrice) || !Number.isInteger(nextPrice) || nextPrice < 0) {
      setFailed(true)
      setFeedback('اكتب سعرًا صحيحًا بالجنيه المصري')
      return
    }
    if (reviewNote.trim().length < 8) {
      setFailed(true)
      setFeedback('اكتب ملاحظة قصيرة توضح مراجعة السعر')
      return
    }

    setFeedback(null)
    setFailed(false)
    startTransition(async () => {
      try {
        const result = await updateAdSlotBasePrice(slot.id, nextPrice, reviewNote.trim())
        if (!result.ok) {
          setFailed(true)
          setFeedback(result.error)
          return
        }

        setSavedPrice(nextPrice)
        setPrice(String(nextPrice))
        setFeedback('تم حفظ السعر الأسبوعي وتسجيل مراجعته')
      } catch {
        setFailed(true)
        setFeedback(
          'تعذر الاتصال بالخادم؛ لم يتم تأكيد حفظ السعر. حدّث الصفحة وتحقق من السعر الحالي قبل إعادة المحاولة.',
        )
      }
    })
  }

  const saveDurationPrice = (durationDays: number) => {
    const draft = durationDrafts.find((item) => item.durationDays === durationDays)
    if (!draft) return

    const nextPrice = Number(draft.value)
    if (!Number.isFinite(nextPrice) || !Number.isInteger(nextPrice) || nextPrice < 1) {
      setDurationFailed(true)
      setDurationFeedback('اكتب سعرًا أكبر من صفر لهذه المدة')
      return
    }
    if (reviewNote.trim().length < 8) {
      setDurationFailed(true)
      setDurationFeedback('اكتب ملاحظة مراجعة السوق أولًا')
      return
    }

    setDurationFailed(false)
    setDurationFeedback(null)
    startTransition(async () => {
      try {
        const result = await updateAdSlotDurationPrice({
          slotId: slot.id,
          durationDays,
          priceEgp: nextPrice,
          reviewNote: reviewNote.trim(),
        })
        if (!result.ok) {
          setDurationFailed(true)
          setDurationFeedback(result.error)
          return
        }

        setDurationDrafts((previous) =>
          previous.map((item) =>
            item.durationDays === durationDays
              ? {
                  ...item,
                  savedPrice: nextPrice,
                  isActive: true,
                  reviewedAt: new Date().toISOString(),
                }
              : item,
          ),
        )
        setDurationFeedback(`تم حفظ سعر ${durationDays} يومًا وتسجيل المراجعة`)
      } catch {
        setDurationFailed(true)
        setDurationFeedback(
          'تعذر الاتصال بالخادم؛ لم يتم تأكيد حفظ سعر المدة. حدّث الصفحة وتحقق من السعر قبل إعادة المحاولة.',
        )
      }
    })
  }

  return (
    <article className={styles.slotCard}>
      <h3 className={styles.slotName}>{slot.name_ar}</h3>
      <p className={styles.slotCode}>
        رمز المساحة <code>{slot.code}</code>
        {placement && <code>{placement.displayCode}</code>}
      </p>
      {placement && <p className={styles.slotPlacement}>{placement.placement}</p>}
      {slot.description && <p className={styles.slotDesc}>{slot.description}</p>}

      <div className={styles.slotCapacity} data-at-capacity={liveAdsCount >= slot.max_concurrent}>
        <span>إعلانات بحالة نشطة</span>
        <strong>
          {liveAdsCount.toLocaleString('ar-EG-u-nu-latn')} /{' '}
          {slot.max_concurrent.toLocaleString('ar-EG-u-nu-latn')}
        </strong>
        <span>
          {liveAdsCount >= slot.max_concurrent
            ? 'بلغ العدد الحد المسجل'
            : 'العدد أقل من الحد المسجل'}
        </span>
      </div>
      <p className={styles.slotCapacityNote} role="note">
        العدد إرشادي حسب حالة الإعلان فقط؛ لا يحجز مواعيد ولا يتحقق من تداخل الفترات. راجع جدول
        المواعيد قبل الاعتماد. منع الاعتماد المتزامن فوق السعة يحتاج حماية ذرية على مستوى قاعدة
        البيانات.
      </p>

      <div className={styles.slotPrice}>
        {savedPrice > 0 ? (
          <>
            <span className={styles.priceNum}>{savedPrice.toLocaleString('ar-EG-u-nu-latn')}</span>
            <span className={styles.priceUnit}>ج.م / 7 أيام</span>
          </>
        ) : (
          <span className={styles.priceUnit}>السعر الأسبوعي لم يُحدد بعد</span>
        )}
      </div>

      <div className={styles.priceEditor}>
        <label className={styles.priceField}>
          <span>السعر الأسبوعي بعد مراجعة السوق</span>
          <span className={styles.priceInputWrap}>
            <input
              type="number"
              min="0"
              max="10000000"
              step="1"
              inputMode="numeric"
              value={price}
              onChange={(event) => {
                setPrice(event.target.value)
                setFeedback(null)
              }}
              disabled={pending}
              aria-label={`السعر الأسبوعي لمساحة ${slot.name_ar}`}
              className={styles.priceInput}
            />
            <span>ج.م</span>
          </span>
        </label>
        <button
          type="button"
          disabled={pending || Number(price) === savedPrice || reviewNote.trim().length < 8}
          onClick={saveBasePrice}
          className={styles.priceSave}
        >
          {pending ? 'جارٍ الحفظ…' : 'حفظ الأسبوع'}
        </button>
      </div>

      <label className={styles.priceReviewNote}>
        <span>ملاحظة مراجعة السوق (تُحفظ في سجل التدقيق)</span>
        <textarea
          value={reviewNote}
          onChange={(event) => setReviewNote(event.target.value)}
          maxLength={300}
          rows={2}
          placeholder="مثال: تمت مراجعة مواضع مشابهة وتكلفة الظهور محليًا..."
          disabled={pending}
        />
      </label>

      {feedback && (
        <p
          className={failed ? styles.priceError : styles.priceSuccess}
          role={failed ? 'alert' : 'status'}
        >
          {failed ? <AlertIcon size={14} /> : <CheckIcon size={14} />}
          <span>{feedback}</span>
        </p>
      )}

      <details className={styles.durationPricing}>
        <summary>إدارة أسعار المدد الأخرى</summary>
        {durationPricingAvailable ? (
          <>
            <p className={styles.durationHint}>
              الأسعار تُحفظ بعد مراجعة السوق، وتظهر للمعلنين بمجرد تفعيلها.
            </p>
            <div className={styles.durationGrid}>
              {durationDrafts.map((draft) => (
                <div key={draft.durationDays} className={styles.durationRow}>
                  <label className={styles.durationLabel}>
                    <span>{draft.durationDays} يومًا</span>
                    <span className={styles.durationInputWrap}>
                      <input
                        type="number"
                        min="1"
                        max="10000000"
                        step="1"
                        inputMode="numeric"
                        value={draft.value}
                        onChange={(event) => {
                          const value = event.target.value
                          setDurationDrafts((previous) =>
                            previous.map((item) =>
                              item.durationDays === draft.durationDays ? { ...item, value } : item,
                            ),
                          )
                          setDurationFeedback(null)
                        }}
                        disabled={pending}
                        aria-label={`سعر الإعلان لمدة ${draft.durationDays} يومًا`}
                      />
                      <span>ج.م</span>
                    </span>
                  </label>
                  <button
                    type="button"
                    disabled={
                      pending ||
                      !draft.value ||
                      Number(draft.value) === draft.savedPrice ||
                      reviewNote.trim().length < 8
                    }
                    onClick={() => saveDurationPrice(draft.durationDays)}
                    className={styles.durationSave}
                  >
                    حفظ
                  </button>
                  <small className={styles.durationMeta}>
                    {draft.isActive && draft.reviewedAt
                      ? `آخر مراجعة: ${new Date(draft.reviewedAt).toLocaleDateString('ar-EG-u-nu-latn')}`
                      : 'لم يُعتمد سعر لهذه المدة'}
                  </small>
                </div>
              ))}
            </div>
            {durationFeedback && (
              <p
                className={durationFailed ? styles.priceError : styles.priceSuccess}
                role={durationFailed ? 'alert' : 'status'}
              >
                {durationFailed ? <AlertIcon size={14} /> : <CheckIcon size={14} />}
                <span>{durationFeedback}</span>
              </p>
            )}
          </>
        ) : (
          <p className={styles.durationUnavailable} role="status">
            تعذر تحميل إعدادات أسعار المدد الإضافية. لم نعرض أسعارًا تقديرية؛ حدّث الصفحة أو راجع
            جاهزية جدول التسعير قبل تعديل هذه المدد.
          </p>
        )}
      </details>
    </article>
  )
}
