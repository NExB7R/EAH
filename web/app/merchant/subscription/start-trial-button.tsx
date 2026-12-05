'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { GiftIcon, AlertIcon } from '@/components/icons'
import { startFreeTrial } from './actions'
import { SELLER_TRIAL_DAYS } from '@/lib/subscription-policy'
import styles from './subscription.module.css'

// زر بدء التجربة المجانية — مرة واحدة لكل نشاط
export default function StartTrialButton({ businessName }: { businessName: string }) {
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handle = () => {
    if (
      !confirm(
        `تبدأ تجربة مجانية لمدة ${SELLER_TRIAL_DAYS} يومًا على باقة مميز للنشاط "${businessName}"؟\n\nالتجربة مرة واحدة لكل نشاط، وتبدأ بعد نشره. لا توجد بطاقة دفع أو خصومات تلقائية.`,
      )
    ) {
      return
    }
    setError(null)
    startTransition(async () => {
      const res = await startFreeTrial()
      if (res.ok) {
        router.refresh()
      } else {
        setError(res.error)
      }
    })
  }

  return (
    <div className={styles.trialCta}>
      <div className={styles.trialCtaBody}>
        <span className={styles.trialCtaIcon}>
          <GiftIcon size={22} />
        </span>
        <div>
          <strong className={styles.trialCtaTitle}>
            جرّب باقة مميز لمدة {SELLER_TRIAL_DAYS} يومًا مجانًا
          </strong>
          <p className={styles.trialCtaDesc}>
            شارة مميز + العروض + أهلية الترند + إحصائيات أساسية + الرد على التقييمات. بدون بطاقة دفع أو خصم تلقائي.
          </p>
        </div>
      </div>
      <button type="button" onClick={handle} disabled={pending} className={styles.trialCtaBtn}>
        {pending ? '...' : 'ابدأ التجربة المجانية'}
      </button>
      {error && (
        <div className={styles.requestErr}>
          <AlertIcon size={12} />
          <span>{error}</span>
        </div>
      )}
    </div>
  )
}
