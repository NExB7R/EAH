import styles from './workspace-loading.module.css'

export default function WorkspaceLoading() {
  return (
    <div className={styles.container} role="status" aria-live="polite" aria-busy="true">
      <span className={styles.srOnly}>جاري تحميل الصفحة</span>
      <div className={styles.skeleton + ' ' + styles.heading} aria-hidden="true" />
      <div className={styles.metrics} aria-hidden="true">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className={styles.skeleton + ' ' + styles.metric} />
        ))}
      </div>
      <div className={styles.content} aria-hidden="true">
        <div className={styles.skeleton + ' ' + styles.sectionTitle} />
        {[0, 1, 2].map((item) => (
          <div key={item} className={styles.skeleton + ' ' + styles.row} />
        ))}
      </div>
    </div>
  )
}
