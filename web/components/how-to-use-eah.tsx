import { TargetIcon, FileTextIcon, PhoneIcon } from './icons'
import styles from './how-to-use-eah.module.css'

// ============================================================
// EAH — How to use (Home)
//   - 3 honest steps: discover -> know -> contact
//   - Server component, CSS-only animations
//   - Respects prefers-reduced-motion
// ============================================================

const STEPS = [
  {
    key: 'discover',
    Icon: TargetIcon,
    title: 'اكتشف',
    description: 'أنشطة وخدمات قريبة منك',
  },
  {
    key: 'know',
    Icon: FileTextIcon,
    title: 'اعرف',
    description: 'صور وتفاصيل وتقييمات تساعدك تختار',
  },
  {
    key: 'contact',
    Icon: PhoneIcon,
    title: 'تواصل',
    description: 'تواصل أو اطلب من مكانك',
  },
] as const

export default function HowToUseEah() {
  return (
    <section className={styles.section} aria-label="كيف تستخدم EAH">
      <ol className={styles.steps}>
        {STEPS.map(({ key, Icon, title, description }, index) => (
          <li key={key} className={styles.step}>
            <span className={styles.stepNumber}>{index + 1}</span>
            <span className={styles.iconWrap} aria-hidden>
              <Icon size={18} />
            </span>
            <span className={styles.textWrap}>
              <strong className={styles.stepTitle}>{title}</strong>
              <span className={styles.stepDesc}>{description}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
