import type { Metadata } from 'next'
import Link from 'next/link'
import styles from '../auth.module.css'

export const metadata: Metadata = {
  title: 'استرجاع كلمة السر',
  robots: { index: false, follow: false },
}

export default function RecoverPage() {
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.header}>
          <span className={styles.recoveryBrand}>EAH</span>
          <span className={styles.recoveryTagline}>استرجاع كلمة السر</span>
        </div>

        <div className={styles.recoveryNotice} role="status" aria-live="polite">
          <h1 className={styles.recoveryTitle}>الاسترجاع الذاتي غير متاح حاليًا</h1>
          <p>
            لم يتم إرسال رمز تحقق أو تغيير كلمة السر من هذه الصفحة. لا تشارك كلمة السر أو أي رمز
            تحقق مع أي شخص.
          </p>
          <p>
            راجع مركز المساعدة لمعرفة الإجراء المتاح لاستعادة الوصول إلى حسابك.
          </p>
        </div>

        <div className={styles.recoveryActions}>
          <Link href="/help" className={styles.recoveryPrimary}>
            مركز المساعدة
          </Link>
          <Link href="/auth" className={styles.link}>
            رجوع لتسجيل الدخول
          </Link>
        </div>
      </div>
    </div>
  )
}
