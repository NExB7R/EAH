import { redirect } from 'next/navigation'
import { getUserSession } from '@/lib/data/user'
import AccountPageHeader from '@/components/account-page-header'
import { getReleaseNotes } from '@/lib/releases/release-notes'
import styles from './updates.module.css'

export const dynamic = 'force-dynamic'

const categoryLabels = {
  feature: 'جديد',
  improvement: 'تحسين',
  fix: 'إصلاح',
  removal: 'إزالة',
} as const

const categoryStyles = {
  feature: styles.categoryFeature,
  improvement: styles.categoryImprovement,
  fix: styles.categoryFix,
  removal: styles.categoryRemoval,
} as const

export default async function AccountUpdatesPage() {
  const session = await getUserSession()
  if (!session) redirect('/auth?next=/account/updates')

  const releases = getReleaseNotes(process.env.VERCEL_ENV)

  return (
    <div className={styles.page}>
      <AccountPageHeader
        title="تحديثات EAH"
        description="تعرف على المزايا الجديدة والتحسينات والإصلاحات والإزالات، وإيه اللي اتغير في المنصة."
      />

      {releases.length === 0 ? (
        <section className={styles.empty} aria-live="polite">
          <span className={styles.emptyIcon} aria-hidden="true">✦</span>
          <h2>لسه مفيش تحديثات منشورة</h2>
          <p>أول ما تحديث جديد ينزل رسميًا، هتلاقي هنا إيه اللي اتغير وإزاي تستفيد منه.</p>
        </section>
      ) : (
        <ol className={styles.releaseList}>
          {releases.map((release) => {
            const date = new Date(release.releasedAt).toLocaleDateString('ar-EG', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })

            return (
              <li key={release.id} className={styles.releaseItem}>
                <article className={styles.releaseCard}>
                  <div className={styles.meta}>
                    <span className={`${styles.category} ${categoryStyles[release.category]}`}>{categoryLabels[release.category]}</span>
                    <span className={styles.version} dir="ltr">{release.version}</span>
                    {release.status === 'preview' && (
                      <span className={styles.previewBadge}>معاينة QA</span>
                    )}
                    <time className={styles.date} dateTime={release.releasedAt}>{date}</time>
                  </div>

                  <h2 className={styles.title}>{release.title}</h2>
                  <p className={styles.summary}>{release.summary}</p>

                  <ul className={styles.highlights}>
                    {release.highlights.map((highlight) => (
                      <li key={highlight}>{highlight}</li>
                    ))}
                  </ul>
                </article>
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}
