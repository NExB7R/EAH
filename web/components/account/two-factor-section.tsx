'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { ShieldCheckIcon } from '@/components/icons'
import { disableTwoFactor } from '@/lib/actions/two-factor'
import type { TwoFactorState } from '@/lib/data/two-factor'
import styles from './two-factor-section.module.css'

type Props = { state: TwoFactorState }

export function TwoFactorSection({ state }: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const handleDisable = () => {
    setError(null)
    setNotice(null)
    startTransition(async () => {
      const result = await disableTwoFactor(code)
      if (result.ok) {
        setCode('')
        setNotice('تم حذف إعداد المصادقة الثنائية المحفوظ.')
        router.refresh()
      } else {
        setError(result.error)
      }
    })
  }

  return (
    <section className={styles.card} aria-labelledby="two-factor-title">
      <header className={styles.header}>
        <span className={styles.icon} aria-hidden="true">
          <ShieldCheckIcon size={18} />
        </span>
        <div>
          <h3 className={styles.title} id="two-factor-title">
            المصادقة الثنائية (2FA)
          </h3>
          <p className={styles.desc}>غير متاحة للتفعيل حاليًا</p>
        </div>
      </header>

      <div className={styles.warning} role="note">
        لا نسمح بتفعيل المصادقة الثنائية قبل اكتمال فرض رمز التحقق داخل رحلة تسجيل الدخول وكل
        الجلسات المحمية. تفعيلها من الإعدادات وحده لن يحمي الحساب عند تسجيل الدخول، لذلك لا تعتمد
        عليها الآن كطبقة حماية فعّالة.
      </div>

      {state.enabled && (
        <div className={styles.legacyState}>
          <p className={styles.helper}>
            يوجد إعداد سابق محفوظ، لكنه لا يُفرض عند تسجيل الدخول. أدخل الرمز الحالي لإزالته حتى
            يكتمل التكامل الأمني.
          </p>
          <div className={styles.codeRow}>
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              dir="ltr"
              maxLength={6}
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              className={styles.codeInput}
              aria-label="كود المصادقة الثنائية الحالي"
            />
          </div>
          {error && <p className={styles.error} role="alert">{error}</p>}
          {notice && <p className={styles.notice} role="status">{notice}</p>}
          <button
            type="button"
            className={styles.dangerBtn}
            onClick={handleDisable}
            disabled={pending || code.length !== 6}
          >
            {pending ? 'جاري إزالة الإعداد…' : 'إزالة إعداد 2FA المحفوظ'}
          </button>
        </div>
      )}
    </section>
  )
}
