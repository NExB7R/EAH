import { redirect } from 'next/navigation'
import { CrownGoldIcon } from '@/components/icons'
import { getUserSession } from '@/lib/data/user'
import { getFavorites } from '@/lib/data/account'
import AccountPageHeader from '@/components/account-page-header'
import EmptyState from '@/components/empty-state'
import BusinessCard from '@/components/business-card'
import styles from '../account-page.module.css'

export default async function FavoritesPage() {
  const session = await getUserSession()
  if (!session) redirect('/auth?next=/account/favorites')

  const favorites = await getFavorites(session.userId)

  return (
    <div>
      <AccountPageHeader
        title="المفضلات"
        description={`${favorites.length.toLocaleString('ar-EG')} نشاط محفوظ`}
      />
      {favorites.length === 0 ? (
        <EmptyState
          Icon={CrownGoldIcon}
          title="مفيش أنشطة محفوظة لسه"
          description="احفظ الأنشطة اللي بتحبها عشان ترجعلها بسرعة — اضغط قلب في أي نشاط"
          ctaHref="/explore"
          ctaLabel="اكتشف أنشطة"
          variant="warning"
        />
      ) : (
        <ul className={styles.grid} aria-label="الأنشطة المحفوظة">
          {favorites.map((f) => (
            <li key={f.id} className={styles.gridItem}>
              <BusinessCard business={f.business as never} tone="gold" />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
