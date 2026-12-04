import Link from 'next/link'
import {
  TargetIcon,
  StoreIcon,
  TrendingUpIcon,
  ArrowLeftIcon,
  SparklesIcon,
} from './icons'
import styles from './three-worlds.module.css'

const JOURNEYS = [
  {
    key: 'buyer',
    href: '/explore',
    eyebrow: 'بتدوّر على حاجة؟',
    title: 'اكتشف اللي حواليك',
    description: 'أماكن وخدمات قريبة منك، بتفاصيل تساعدك تختار.',
    action: 'ابدأ الاكتشاف',
    Icon: TargetIcon,
    tone: 'buyer',
  },
  {
    key: 'seller',
    href: '/merchant/apply',
    eyebrow: 'عندك نشاط؟',
    title: 'خلّي الناس تعرفك',
    description: 'اعرض نشاطك وصوره وتفاصيله لناس منطقتك.',
    action: 'أضف نشاطك',
    Icon: StoreIcon,
    tone: 'seller',
  },
  {
    key: 'advertiser',
    href: '/advertise',
    eyebrow: 'عايز تعلن؟',
    title: 'وصّل إعلانك للناس الصح',
    description: 'اختار مساحة مناسبة واتعرّف على تفاصيل الإعلان.',
    action: 'شوف المساحات',
    Icon: TrendingUpIcon,
    tone: 'advertiser',
  },
] as const

export default function ThreeWorlds() {
  return (
    <section className={styles.section} aria-labelledby="three-worlds-title">
      <header className={styles.header}>
        <span className={styles.eyebrow}>
          <SparklesIcon size={14} aria-hidden="true" />
          رحلتك تبدأ من هنا
        </span>
        <h2 id="three-worlds-title" className={styles.title}>
          إنت مين في EAH؟
        </h2>
        <p className={styles.subtitle}>اختار اللي محتاجه، والباقي علينا</p>
      </header>

      <div className={styles.grid} aria-label="مسارات استخدام EAH">
        {JOURNEYS.map(({ key, href, eyebrow, title, description, action, Icon, tone }) => (
          <Link key={key} href={href} className={`${styles.card} ${styles[tone]}`}>
            <div className={styles.cardTop}>
              <span className={styles.iconWrap} aria-hidden="true">
                <Icon size={22} />
              </span>
              <span className={styles.cardEyebrow}>{eyebrow}</span>
            </div>
            <strong className={styles.cardTitle}>{title}</strong>
            <span className={styles.cardDesc}>{description}</span>
            <span className={styles.cta}>
              {action}
              <ArrowLeftIcon size={15} aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
