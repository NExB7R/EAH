import { redirect } from 'next/navigation'
import { StoreIcon } from '@/components/icons'
import { getUserSession } from '@/lib/data/user'
import { getFollowing } from '@/lib/data/account'
import AccountPageHeader from '@/components/account-page-header'
import EmptyState from '@/components/empty-state'
import BusinessCard from '@/components/business-card'
import styles from '../account-page.module.css'

export default async function FollowingPage() {
  const session = await getUserSession()
  if (!session) redirect('/auth?next=/account/following')

  const following = await getFollowing(session.userId)

  return (
    <div>
      <AccountPageHeader
        title="المتابعات"
        description={`${following.length.toLocaleString('ar-EG')} نشاط بتتابعه`}
      />
      {following.length === 0 ? (
        <EmptyState
          Icon={StoreIcon}
          title="مفيش متابعات لسه"
          description="تابع الأنشطة اللي بتحبها — أول ما ينزل عرض أو إعلان جديد هيوصلك إشعار"
          ctaHref="/explore"
          ctaLabel="اكتشف أنشطة"
          variant="info"
        />
      ) : (
        <ul className={styles.grid} aria-label="الأنشطة التي تتابعها">
          {following.map((f) => (
            <li key={f.id} className={styles.gridItem}>
              <BusinessCard business={f.business as never} tone="purple" />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
