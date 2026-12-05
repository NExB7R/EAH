'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertIcon, ArrowLeftIcon } from '@/components/icons'
import styles from './workspace-error.module.css'

type Props = {
  error: Error & { digest?: string }
  reset: () => void
  homeHref: string
  homeLabel: string
}

export default function WorkspaceError({ error, reset, homeHref, homeLabel }: Props) {
  useEffect(() => {
    console.error('[workspace-error]', error.digest ?? error.name)
  }, [error])

  return (
    <div className={styles.container}>
      <section className={styles.card} role="alert" aria-labelledby="workspace-error-title">
        <span className={styles.icon} aria-hidden="true">
          <AlertIcon size={27} />
        </span>
        <span className={styles.eyebrow}>تعذر تحميل المحتوى</span>
        <h1 id="workspace-error-title" className={styles.title}>
          حصلت مشكلة مؤقتة
        </h1>
        <p className={styles.description}>
          الصفحة مش قادرة تعرض البيانات دلوقتي. أعد المحاولة، ولو المشكلة استمرت تواصل مع الدعم.
        </p>
        {error.digest && (
          <p className={styles.reference}>
            <span>مرجع المتابعة</span>
            <code dir="ltr">{error.digest}</code>
          </p>
        )}
        <div className={styles.actions}>
          <button type="button" className={styles.retry} onClick={reset}>
            إعادة المحاولة
          </button>
          <Link href={homeHref} className={styles.home}>
            <span>{homeLabel}</span>
            <ArrowLeftIcon size={15} />
          </Link>
        </div>
      </section>
    </div>
  )
}
