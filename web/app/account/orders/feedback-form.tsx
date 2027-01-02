'use client'

import { useCallback, useEffect, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { StarIcon, AlertIcon, CheckCircleIcon, CloseIcon } from '@/components/icons'
import { submitOrderFeedback } from './actions'
import { FEEDBACK_ISSUE_LABEL, type FeedbackIssueType } from '@/lib/data/orders'
import styles from './feedback-form.module.css'

type Props = {
  orderId: string
  businessName: string
}

export default function FeedbackForm({ orderId, businessName }: Props) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const modalRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const wasOpenRef = useRef(false)
  const [pending, startTransition] = useTransition()
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [issue, setIssue] = useState<FeedbackIssueType | null>(null)
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const resetAll = useCallback(() => {
    setRating(0)
    setHover(0)
    setIssue(null)
    setText('')
    setError(null)
    setSuccess(false)
  }, [])

  const handleClose = useCallback(() => {
    if (pending) return
    resetAll()
    setOpen(false)
  }, [pending, resetAll])

  const closeHandlerRef = useRef(handleClose)

  useEffect(() => {
    closeHandlerRef.current = handleClose
  }, [handleClose])

  useEffect(() => {
    if (!open) {
      if (wasOpenRef.current) triggerRef.current?.focus()
      wasOpenRef.current = false
      return
    }

    wasOpenRef.current = true
    closeRef.current?.focus()

    const handleDialogKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeHandlerRef.current()
        return
      }

      if (event.key !== 'Tab') return

      const focusable = modalRef.current?.querySelectorAll<HTMLElement>(
        'button:not(:disabled), textarea:not(:disabled), input:not(:disabled), select:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])',
      )
      if (!focusable?.length) {
        event.preventDefault()
        modalRef.current?.focus()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const focusIsInside = modalRef.current?.contains(document.activeElement) ?? false

      if (event.shiftKey && (document.activeElement === first || !focusIsInside)) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && (document.activeElement === last || !focusIsInside)) {
        event.preventDefault()
        first?.focus()
      }
    }

    document.addEventListener('keydown', handleDialogKeyDown)
    return () => document.removeEventListener('keydown', handleDialogKeyDown)
  }, [open])

  const submit = () => {
    if (rating < 1) {
      setError('اختار تقييم من 1 لـ 5')
      return
    }
    setError(null)
    startTransition(async () => {
      const res = await submitOrderFeedback({
        orderId,
        rating,
        issue_type: issue,
        text,
      })
      if (res.ok) {
        setSuccess(true)
        setTimeout(() => {
          resetAll()
          setOpen(false)
          router.refresh()
        }, 900)
      } else {
        setError(res.error)
      }
    })
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        className={styles.trigger}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <StarIcon size={14} />
        <span>قيّم الطلب</span>
      </button>

      {open && (
        <div className={styles.backdrop} onClick={handleClose}>
          <div
            ref={modalRef}
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="feedback-dialog-title"
            aria-busy={pending}
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              ref={closeRef}
              type="button"
              onClick={handleClose}
              className={styles.close}
              aria-label="إغلاق"
            >
              <CloseIcon size={16} />
            </button>

            {success ? (
              <div className={styles.successBox}>
                <span className={styles.successIcon}>
                  <CheckCircleIcon size={36} />
                </span>
                <h3 id="feedback-dialog-title" className={styles.successTitle}>
                  شكراً!
                </h3>
                <p className={styles.successText}>
                  تقييمك بيساعدنا نتابع جودة تنفيذ الطلب ونحل أي مشكلة.
                </p>
              </div>
            ) : (
              <>
                <h3 id="feedback-dialog-title" className={styles.title}>
                  قيّم طلبك من {businessName}
                </h3>
                <p className={styles.subtitle}>
                  التقييم ده خاص بتجربة الطلب، ومش بيغيّر نجوم النشاط العامة.
                </p>

                {/* Stars */}
                <div className={styles.stars} role="group" aria-label="اختار تقييم تجربتك">
                  {[1, 2, 3, 4, 5].map((n) => {
                    const filled = (hover || rating) >= n
                    return (
                      <button
                        key={n}
                        type="button"
                        onMouseEnter={() => setHover(n)}
                        onMouseLeave={() => setHover(0)}
                        onClick={() => setRating(n)}
                        disabled={pending}
                        className={`${styles.star} ${filled ? styles.starFilled : ''}`}
                        aria-label={`${n} من 5`}
                        aria-pressed={rating === n}
                      >
                        <StarIcon size={32} />
                      </button>
                    )
                  })}
                </div>
                {rating > 0 && (
                  <p className={styles.ratingLabel}>
                    {rating === 5
                      ? 'ممتاز'
                      : rating === 4
                        ? 'جيد جداً'
                        : rating === 3
                          ? 'جيد'
                          : rating === 2
                            ? 'مقبول'
                            : 'ضعيف'}
                  </p>
                )}

                {/* Issue type (only if low rating) */}
                {rating > 0 && rating <= 3 && (
                  <div className={styles.issueWrap}>
                    <span className={styles.label}>إيه المشكلة الأساسية؟ (اختياري)</span>
                    <div className={styles.issueOptions} role="group" aria-label="نوع المشكلة">
                      {(Object.keys(FEEDBACK_ISSUE_LABEL) as FeedbackIssueType[]).map((k) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => setIssue(issue === k ? null : k)}
                          disabled={pending}
                          className={`${styles.issueBtn} ${issue === k ? styles.issueBtnActive : ''}`}
                          aria-pressed={issue === k}
                        >
                          {FEEDBACK_ISSUE_LABEL[k]}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Comment */}
                <div className={styles.commentWrap}>
                  <label className={styles.label} htmlFor="feedback-text">
                    ملاحظات إضافية (اختياري)
                  </label>
                  <textarea
                    id="feedback-text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    maxLength={500}
                    rows={3}
                    className={styles.textarea}
                    placeholder="قولنا إيه اللي حصل..."
                    dir="rtl"
                    disabled={pending}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? 'feedback-form-error' : undefined}
                  />
                </div>

                {error && (
                  <div id="feedback-form-error" className={styles.error} role="alert">
                    <AlertIcon size={12} />
                    <span>{error}</span>
                  </div>
                )}

                <div className={styles.actions}>
                  <button
                    type="button"
                    onClick={submit}
                    disabled={pending || rating < 1}
                    className={styles.submitBtn}
                  >
                    {pending ? 'بيتم…' : 'إرسال التقييم'}
                  </button>
                  <button
                    type="button"
                    onClick={handleClose}
                    disabled={pending}
                    className={styles.cancelBtn}
                  >
                    إلغاء
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}
