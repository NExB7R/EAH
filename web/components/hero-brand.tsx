import Logo from './logo'
import styles from './hero-brand.module.css'

/** الصفحة الرئيسية تستخدم نفس هوية الفانوس المتحركة المعتمدة في بقية المنصة. */
export default function HeroBrand() {
  return (
    <div className={styles.brand}>
      <Logo size="lg" variant="full" href={null} highPriority />
    </div>
  )
}
