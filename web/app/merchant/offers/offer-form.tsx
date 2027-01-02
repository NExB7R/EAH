'use client'

import { useId, useState, useTransition } from 'react'
import type { FormEvent } from 'react'
import { PlusIcon, CloseIcon, GiftIcon } from '@/components/icons'
import { createOffer } from './actions'
import styles from './offers.module.css'
import motionStyles from './offers-motion.module.css'

type Feedback = { kind: 'success' | 'error'; message: string }

export default function OfferForm() {
  const formId = useId()
  const [open, setOpen] = useState(false)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [pending, startTransition] = useTransition()

  const closeForm = () => {
    if (pending) return
    setOpen(false)
    setFeedback(null)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    setFeedback(null)

    startTransition(async () => {
      try {
        const result = await createOffer(formData)
        if (result.ok) {
          form.reset()
          setFeedback({ kind: 'success', message: 'تم إنشاء العرض بنجاح' })
        } else {
          setFeedback({ kind: 'error', message: result.error })
        }
      } catch {
        setFeedback({
          kind: 'error',
          message: 'تعذر إنشاء العرض حالياً. بياناتك ما زالت في النموذج؛ حاول مرة تانية.',
        })
      }
    })
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setFeedback(null)
          setOpen((previous) => !previous)
        }}
        className={styles.newBtn}
        aria-expanded={open}
        aria-controls={formId}
        disabled={pending}
      >
        <PlusIcon size={16} />
        <span>{open ? 'إخفاء النموذج' : 'عرض جديد'}</span>
      </button>

      {open && (
        <form
          id={formId}
          onSubmit={handleSubmit}
          className={styles.form + ' ' + motionStyles.composerFormScene}
          data-eah-scene="offer-create-form"
          aria-labelledby={formId + '-title'}
        >
          <div className={styles.formHead}>
            <span className={styles.formHeadIcon} aria-hidden="true">
              <GiftIcon size={18} />
            </span>
            <h3 id={formId + '-title'} className={styles.formTitle}>
              تفاصيل العرض الجديد
            </h3>
            <button
              type="button"
              onClick={closeForm}
              className={styles.formClose}
              aria-label="إغلاق نموذج العرض"
              disabled={pending}
            >
              <CloseIcon size={16} />
            </button>
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor={formId + '-title-input'}>
              عنوان العرض
            </label>
            <input
              id={formId + '-title-input'}
              name="title"
              type="text"
              required
              minLength={3}
              maxLength={80}
              autoComplete="off"
              placeholder="مثلاً: خصم 20% على البيتزا"
              className={styles.input}
              dir="rtl"
              disabled={pending}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor={formId + '-description'}>
              وصف العرض (اختياري)
            </label>
            <textarea
              id={formId + '-description'}
              name="description"
              maxLength={400}
              rows={3}
              placeholder="اكتب تفاصيل العرض بوضوح..."
              className={styles.textarea}
              dir="rtl"
              disabled={pending}
            />
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor={formId + '-price'}>
                السعر بالجنيه (اختياري)
              </label>
              <input
                id={formId + '-price'}
                name="price"
                type="number"
                min="0"
                step="0.01"
                className={styles.input}
                dir="ltr"
                inputMode="decimal"
                disabled={pending}
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label} htmlFor={formId + '-starts'}>
                يبدأ من
              </label>
              <input
                id={formId + '-starts'}
                name="startsAt"
                type="date"
                className={styles.input}
                dir="ltr"
                disabled={pending}
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label} htmlFor={formId + '-ends'}>
                ينتهي في
              </label>
              <input
                id={formId + '-ends'}
                name="endsAt"
                type="date"
                className={styles.input}
                dir="ltr"
                disabled={pending}
              />
            </div>
          </div>

          <label className={styles.switch}>
            <input type="checkbox" name="isPublished" defaultChecked disabled={pending} />
            <span>انشر العرض فوراً وأشعر المتابعين</span>
          </label>

          {feedback && (
            <p
              className={styles.msg + ' ' + (feedback.kind === 'error' ? styles.msgError : '')}
              role={feedback.kind === 'success' ? 'status' : 'alert'}
              aria-live={feedback.kind === 'success' ? 'polite' : 'assertive'}
            >
              {feedback.message}
            </p>
          )}

          <div className={styles.formActions}>
            <button type="submit" disabled={pending} className={styles.submitBtn}>
              {pending ? 'جارٍ الحفظ...' : 'حفظ العرض'}
            </button>
            <button
              type="button"
              onClick={closeForm}
              disabled={pending}
              className={styles.cancelBtn}
            >
              إغلاق
            </button>
          </div>
        </form>
      )}
    </>
  )
}
