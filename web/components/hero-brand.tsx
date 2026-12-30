import Logo from './logo'
import styles from './hero-brand.module.css'

/** Primary brand lockup: the isolated lamp reveals the original EAH smoke wordmark. */
export default function HeroBrand() {
  return (
    <div className={styles.brand}>
      <Logo size="lg" variant="full" href={null} highPriority />
      <p className={styles.slogan}>اللي نفسك فيه؟</p>
    </div>
  )
}
