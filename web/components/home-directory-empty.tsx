import Link from 'next/link'
import { ArrowLeftIcon, MapPinIcon, SearchIcon, StoreIcon } from '@/components/icons'
import { CHIPS } from '@/lib/chips-config'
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
  const categories = CHIPS.filter((chip) => chip.group === 'types')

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
        <div className={styles.actions}>
          <Link href="/explore" className={styles.primaryAction}>
            استكشف الدليل
            <ArrowLeftIcon size={16} aria-hidden="true" />
          </Link>
          <Link href="/merchant/apply" className={styles.secondaryAction}>
            أضف نشاطك
          </Link>
        </div>
        <p className={styles.note}>
          <span className={styles.noteDot} aria-hidden="true" />
          بنعرض الأنشطة المنشورة والمعتمدة فقط
        </p>
      </div>

      <div className={styles.catalogue}>
        <header className={styles.sectionHeader}>
          <div>
            <span className={styles.sectionEyebrow}>ابدأ من احتياجك</span>
            <h3 className={styles.sectionTitle}>تصفّح الأقسام</h3>
          </div>
          <Link href="/explore" className={styles.textLink}>
            كل الأقسام
            <ArrowLeftIcon size={15} aria-hidden="true" />
          </Link>
        </header>

        <div className={styles.categoryGrid}>
          {categories.map((chip) => {
            const Icon = chip.Icon
            return (
              <Link
                key={chip.key}
                href={`/explore?type=${encodeURIComponent(chip.action.type === 'filter' ? chip.action.value : chip.key)}`}
                className={styles.categoryCard}
              >
                <span className={styles.categoryIcon} aria-hidden="true">
                  <Icon size={21} />
                </span>
                <span className={styles.categoryLabel}>{chip.label}</span>
                <ArrowLeftIcon size={14} className={styles.categoryArrow} aria-hidden="true" />
              </Link>
            )
          })}
        </div>
      </div>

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
    <section className={styles.loadingSection} aria-label="جاري تحميل محتوى الصفحة" aria-busy="true">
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
