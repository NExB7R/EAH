import Link from 'next/link'
import { AlertIcon, ArrowLeftIcon, MapPinIcon, SearchIcon, StoreIcon } from '@/components/icons'
import styles from './home-directory-empty.module.css'

type Props = {
  status: 'empty' | 'unavailable'
}

const QUICK_LINKS = [
  {
    href: '/explore',
    title: 'استكشف الدليل',
    description: 'ابدأ من الأقسام وابحث عن اللي محتاجه',
    action: 'افتح الاكتشاف',
    Icon: SearchIcon,
  },
  {
    href: '/find',
    title: 'ابحث برقم النشاط',
    description: 'وصل للنشاط مباشرة باستخدام رقمه',
    action: 'ابحث الآن',
    Icon: MapPinIcon,
  },
  {
    href: '/merchant/apply',
    title: 'أضف نشاطك',
    description: 'خلّي نشاطك جزءًا من دليل المنطقة',
    action: 'قدّم نشاطك',
    Icon: StoreIcon,
  },
] as const

export default function HomeDirectoryEmpty({ status }: Props) {
  const isUnavailable = status === 'unavailable'

  return (
    <section className={styles.section} aria-labelledby="home-directory-title">
      <div className={styles.intro}>
        <span className={styles.eyebrow}>
          <MapPinIcon size={14} aria-hidden="true" />
          دليل EAH المحلي
        </span>
        <h2 id="home-directory-title" className={styles.title}>
          {isUnavailable ? 'الدليل مش ظاهر بالكامل دلوقتي' : 'دليلك المحلي بيبدأ من هنا'}
        </h2>
        <p className={styles.description}>
          {isUnavailable
            ? 'حصل تعذّر مؤقت أثناء تحميل الأنشطة. تقدر تستخدم أقسام الدليل والبحث، والأنشطة هتظهر بمجرد نجاح التحميل.'
            : 'الأقسام جاهزة علشان توصل للي بتدور عليه بسهولة. الأنشطة المعتمدة هتظهر هنا بمجرد نشرها على المنصة.'}
        </p>
        <p className={styles.note}>
          <span className={styles.noteDot} aria-hidden="true" />
          بنعرض الأنشطة المنشورة والمعتمدة فقط
        </p>
      </div>

      <header className={styles.sectionHeader}>
        <div>
          <span className={styles.sectionEyebrow}>خطوتك التالية</span>
          <h3 className={styles.sectionTitle}>تقدر تبدأ من هنا</h3>
        </div>
      </header>

      <div className={styles.quickLinks}>
        {QUICK_LINKS.map(({ href, title, description, action, Icon }) => (
          <Link key={href} href={href} className={styles.quickCard}>
            <span className={styles.quickIcon} aria-hidden="true">
              <Icon size={20} />
            </span>
            <span className={styles.quickText}>
              <strong>{title}</strong>
              <span>{description}</span>
              <span className={styles.quickAction}>
                {action}
                <ArrowLeftIcon size={13} aria-hidden="true" />
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

export function HomeSectionsFallback() {
  return (
    <section
      className={styles.loadingSection}
      aria-label="جاري تحميل محتوى الصفحة"
      aria-busy="true"
    >
      <div className={styles.loadingHeader}>
        <span />
        <span />
      </div>
      <div className={styles.loadingGrid}>
        <span />
        <span />
        <span />
        <span />
      </div>
    </section>
  )
}

export function HomeQaPreviewBanner({
  businessCount,
  offerCount,
  canManageBusinesses = false,
}: {
  businessCount: number
  offerCount: number
  canManageBusinesses?: boolean
}) {
  return (
    <aside className={styles.qaPreviewBanner} aria-label="وضع المعاينة التجريبية">
      <span className={styles.qaPreviewIcon} aria-hidden="true">
        <AlertIcon size={19} />
      </span>
      <div className={styles.qaPreviewCopy}>
        <div className={styles.qaPreviewHeading}>
          <strong>وضع المعاينة التجريبية</strong>
          <span>
            {businessCount} نشاط · {offerCount} عرض
          </span>
        </div>
        <p>
          هذه سجلات اختبار وليست أنشطة حقيقية. لا تستخدم بياناتها للتواصل أو الشراء أو إصدار أحكام
          على نشاط فعلي.
        </p>
      </div>
      <div className={styles.qaPreviewActions}>
        {canManageBusinesses ? (
          <Link href="/admin/businesses/new" className={styles.qaPreviewPrimary}>
            أضف أول نشاط حقيقي
            <ArrowLeftIcon size={14} />
          </Link>
        ) : (
          <Link href="/explore" className={styles.qaPreviewPrimary}>
            استكشف الأنشطة الحقيقية
            <ArrowLeftIcon size={14} />
          </Link>
        )}
        <Link href="/" className={styles.qaPreviewSecondary}>
          العودة للعرض العام
        </Link>
      </div>
    </aside>
  )
}
