import Logo from './logo'
import styles from './hero-brand.module.css'

/** The homepage uses the same shared EAH logo composition as every other page. */
export default function HeroBrand() {
  return (
    <div className={styles.brand}>
      <Logo size="lg" variant="full" href={null} highPriority />
      <p className={styles.slogan}>اللي نفسك فيه؟</p>
    </div>
  )
}
