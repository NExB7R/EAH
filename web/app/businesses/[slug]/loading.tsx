import styles from './loading.module.css'

export default function Loading() {
  return (
    <main className={styles.page} role="status" aria-live="polite" aria-busy="true">
      <p className={styles.srOnly}>جاري تحميل تفاصيل النشاط...</p>

      <div className={styles.hero} aria-hidden="true" />

      <div className={styles.summary} aria-hidden="true">
        <span className={styles.title} />
        <span className={styles.subtitle} />
        <span className={styles.meta} />
      </div>

      <div className={styles.grid} aria-hidden="true">
        <span className={styles.card} />
        <span className={styles.card} />
        <span className={styles.card} />
      </div>
    </main>
  )
}
