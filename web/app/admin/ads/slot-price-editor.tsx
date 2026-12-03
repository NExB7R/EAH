'use client'

import { useState, useTransition } from 'react'
import { CheckIcon, AlertIcon } from '@/components/icons'
import type { SlotOption } from '@/lib/data/ads'
import { updateAdSlotBasePrice } from './actions'
import { getAdSlotPlacement } from '@/lib/ads/placements'
import styles from './ads.module.css'

type Props = {
  slot: SlotOption
}

export default function SlotPriceEditor({ slot }: Props) {
  const [price, setPrice] = useState(String(slot.base_price_egp))
  const [savedPrice, setSavedPrice] = useState(slot.base_price_egp)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const [pending, startTransition] = useTransition()
  const placement = getAdSlotPlacement(slot.code)

  const save = () => {
    const nextPrice = Number(price)
    if (!Number.isFinite(nextPrice) || !Number.isInteger(nextPrice) || nextPrice < 0) {
      setFailed(true)
      setFeedback('اكتب سعرًا صحيحًا بالجنيه المصري')
      return
    }

    setFeedback(null)
    setFailed(false)
    startTransition(async () => {
      const result = await updateAdSlotBasePrice(slot.id, nextPrice)
      if (!result.ok) {
        setFailed(true)
        setFeedback(result.error)
        return
      }

      setSavedPrice(nextPrice)
      setPrice(String(nextPrice))
      setFeedback('تم تحديث السعر الأسبوعي وسيظهر في صفحة الإعلان')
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

      <div className={styles.slotPrice}>
        {savedPrice > 0 ? (
          <>
            <span className={styles.priceNum}>{savedPrice.toLocaleString('ar-EG')}</span>
            <span className={styles.priceUnit}>ج.م / 7 أيام</span>
          </>
        ) : (
          <span className={styles.priceUnit}>السعر لم يُحدد بعد</span>
        )}
      </div>

      <form
        className={styles.priceEditor}
        onSubmit={(event) => {
          event.preventDefault()
          save()
        }}
      >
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
        <button type="submit" disabled={pending || Number(price) === savedPrice} className={styles.priceSave}>
          {pending ? 'جارٍ الحفظ…' : 'حفظ السعر'}
        </button>
      </form>

      {feedback && (
        <p className={failed ? styles.priceError : styles.priceSuccess} role="status">
          {failed ? <AlertIcon size={14} /> : <CheckIcon size={14} />}
          <span>{feedback}</span>
        </p>
      )}
    </article>
  )
}
