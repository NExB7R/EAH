import { redirect } from 'next/navigation'
import { ShieldCheckIcon, PhoneIcon, FileTextIcon, CheckCircleIcon } from '@/components/icons'
import { getUserSession } from '@/lib/data/user'
import { getFullProfile } from '@/lib/data/account'
import AccountPageHeader from '@/components/account-page-header'
import styles from './verify.module.css'

export default async function VerifyPage() {
  const session = await getUserSession()
  if (!session) redirect('/auth?next=/account/verify')

  const profile = await getFullProfile(session.userId)
  if (!profile) redirect('/auth?next=/account/verify')

  const phoneVerified = !!profile.phone_verified_at
  const emailVerified = session.emailVerified
  const bothVerified = phoneVerified && emailVerified

  return (
    <div>
      <AccountPageHeader
        title="توثيق الحساب"
        description="تابع حالة تأكيد رقم الموبايل والبريد الإلكتروني المرتبطين بحسابك."
      />

      <div className={`${styles.banner} ${bothVerified ? styles.bannerOk : ''}`}>
        <span className={styles.bannerIcon}>
          <ShieldCheckIcon size={32} />
        </span>
        <div className={styles.bannerText}>
          <h3 className={styles.bannerTitle}>
            {bothVerified ? 'تم تأكيد بيانات حسابك ✓' : 'التحقق من الحساب غير مكتمل'}
          </h3>
          <p className={styles.bannerDesc}>
            {bothVerified
              ? 'تم تأكيد رقم الموبايل والبريد الإلكتروني المرتبطين بحسابك.'
              : 'هذه الصفحة تعرض حالة وسائل التواصل المرتبطة بحسابك. إجراءات التحقق الذاتي الكاملة غير متاحة من هنا حاليًا.'}
          </p>
        </div>
      </div>

      <div className={styles.list}>
        <div className={`${styles.row} ${phoneVerified ? styles.rowOk : ''}`}>
          <span className={styles.rowIcon}>
            <PhoneIcon size={22} />
          </span>
          <div className={styles.rowBody}>
            <span className={styles.rowTitle}>توثيق رقم الموبايل</span>
            <span className={styles.rowDesc}>
              {phoneVerified
                ? 'تم تأكيد رقم الموبايل المرتبط بالحساب.'
                : 'لم يتم تأكيد رقم الموبايل بعد.'}
            </span>
          </div>
          <span className={styles.rowStatus}>
            {phoneVerified ? <CheckCircleIcon size={20} /> : 'غير مؤكد'}
          </span>
        </div>

        <div className={`${styles.row} ${emailVerified ? styles.rowOk : ''}`}>
          <span className={styles.rowIcon}>
            <FileTextIcon size={22} />
          </span>
          <div className={styles.rowBody}>
            <span className={styles.rowTitle}>توثيق البريد الإلكتروني</span>
            <span className={styles.rowDesc}>
              {emailVerified
                ? 'تم تأكيد البريد الإلكتروني المرتبط بالحساب.'
                : 'لم يتم تأكيد البريد الإلكتروني بعد.'}
            </span>
          </div>
          <span className={styles.rowStatus}>
            {emailVerified ? <CheckCircleIcon size={20} /> : 'غير مؤكد'}
          </span>
        </div>
      </div>

      <p className={styles.note}>
        الصفحة تعرض حالة التحقق الحالية فقط؛ لا يتوفر منها الآن إرسال كود للهاتف أو رابط للبريد الإلكتروني.
      </p>
    </div>
  )
}
