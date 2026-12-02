import Link from 'next/link'
import { TargetIcon, StoreIcon, TrendingUpIcon } from './icons'
import styles from './three-worlds.module.css'

// ============================================================
// EAH — Three Worlds (Home)
//   - Customer (active) -> /explore
//   - Merchant (active) -> /merchant/apply
//   - Advertiser (coming soon, disabled)
// ============================================================

export default function ThreeWorlds() {
  return (
    <section className={styles.section} aria-labelledby="three-worlds-title">
      <header className={styles.header}>
        <h2 id="three-worlds-title" className={styles.title}>
          إنت مين في EAH؟
        </h2>
        <p className={styles.subtitle}>اختار عالمك وابدأ</p>
      </header>

      <div className={styles.grid}>
        <Link href="/explore" className={styles.card}>
          <span className={styles.iconWrap} aria-hidden>
            <TargetIcon size={28} />
          </span>
          <h3 className={styles.cardTitle}>اكتشف اللي حواليك</h3>
          <p className={styles.cardDesc}>مطاعم، صيدليات، خدمات — كله في مكان واحد</p>
          <span className={styles.cta}>اكتشف</span>
        </Link>

        <Link href="/merchant/apply" className={styles.card}>
          <span className={styles.iconWrap} aria-hidden>
            <StoreIcon size={28} />
          </span>
          <h3 className={styles.cardTitle}>ضيف نشاطك</h3>
          <p className={styles.cardDesc}>صفحة احترافية مجاناً + تواصل مباشر مع عملائك</p>
          <span className={styles.cta}>ضيف نشاطك</span>
        </Link>

        <div className={`${styles.card} ${styles.disabled}`} aria-disabled="true">
          <span className={styles.iconWrap} aria-hidden>
            <TrendingUpIcon size={28} />
          </span>
          <h3 className={styles.cardTitle}>أعلن معانا</h3>
          <p className={styles.cardDesc}>مساحات إعلانية قوية قريباً</p>
          <span className={styles.badge}>قريباً</span>
        </div>
      </div>
    </section>
  )
}
