import type { Metadata } from 'next'
import Link from 'next/link'
import { CheckCircleIcon, StoreIcon, ArrowLeftIcon } from '@/components/icons'
import SecondaryHero from '@/components/secondary-hero'
import styles from './success.module.css'

export const metadata: Metadata = { title: 'تم التسجيل' }

export default function SuccessPage() {
  return (
    <main className={styles.page}>
      <SecondaryHero showNav={false} />

      <section className={styles.section}>
        <div className={styles.frame}>
          <span className={styles.icon} aria-hidden>
            <CheckCircleIcon size={56} />
          </span>

          <h1 className={styles.title}>تم استلام طلب نشاطك ✓</h1>

          <p className={styles.text}>
            أهلاً بيك في EAH. طلبك وصل بنجاح، والنشاط هيفضل مسودة لحد ما الإدارة تراجعه ويوافق على
            نشره. هتوصلك رسالة لما حالة الطلب تتحدّث.
          </p>

          <div className={styles.info}>
            <strong>الخطوة التالية</strong>
            <span>
              افتح لوحة إدارة النشاط عشان تكمّل صور النشاط وساعات العمل والتفاصيل. الصفحة العامة وطلبات
              واتساب مش هتظهر للزوار قبل اعتماد النشر وتجهيز قنوات التواصل.
            </span>
          </div>

          <div className={styles.actions}>
            <Link href="/merchant" className={styles.btnPrimary}>
              <StoreIcon size={18} />
              <span>افتح لوحة التحكم</span>
            </Link>
            <Link href="/" className={styles.btnGhost}>
              <span>رجوع للرئيسية</span>
              <ArrowLeftIcon size={14} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
