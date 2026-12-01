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
    description: 'ابحث عن اللي محتاجه — مطعم، صيدلية، خدمة',
  },
  {
    key: 'know',
    Icon: FileTextIcon,
    title: 'اعرف',
    description: 'شوف التفاصيل والتقييمات والصور الحقيقية',
  },
  {
    key: 'contact',
    Icon: PhoneIcon,
    title: 'تواصل',
    description: 'كلمهم مباشرة أو ابعت طلب بسيط',
  },
] as const

export default function HowToUseEah() {
  return (
    <section className={styles.section} aria-labelledby="how-to-use-title">
      <header className={styles.header}>
        <h2 id="how-to-use-title" className={styles.title}>
          كيف تستفيد من EAH؟
        </h2>
        <p className={styles.subtitle}>3 خطوات بسيطة توصلك للي محتاجه</p>
      </header>

      <ol className={styles.steps}>
        {STEPS.map(({ key, Icon, title, description }) => (
          <li key={key} className={styles.step}>
            <span className={styles.iconWrap} aria-hidden>
              <Icon size={24} />
            </span>
            <div className={styles.textWrap}>
              <h3 className={styles.stepTitle}>{title}</h3>
              <p className={styles.stepDesc}>{description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
