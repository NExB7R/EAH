import { Suspense } from 'react'
import { headers } from 'next/headers'
import AuthForm from './auth-form'
import styles from './auth.module.css'

export const metadata = {
  title: 'تسجيل الدخول / إنشاء حساب',
  description: 'سجّل حساب EAH عشان تقدر تكشف الأرقام، تقيّم الأنشطة، وتطلب مباشرة.',
  robots: { index: false, follow: false },
}

export default async function AuthPage() {
  const nonce = (await headers()).get('x-nonce') ?? ''
  return (
    <Suspense
      fallback={
        <main className={styles.page}>
          <section className={styles.card} role="status" aria-live="polite" aria-busy="true">
            <div className={styles.header}>
              <div className={styles.logo}>EAH</div>
            </div>
            <p className={styles.label} style={{ textAlign: 'center' }}>
              بنجهز نموذج تسجيل الدخول وإنشاء الحساب...
            </p>
          </section>
        </main>
      }
    >
      <AuthForm nonce={nonce} />
    </Suspense>
  )
}
