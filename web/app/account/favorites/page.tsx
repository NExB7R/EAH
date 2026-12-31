import { redirect } from 'next/navigation'
import { CrownGoldIcon } from '@/components/icons'
import { getUserSession } from '@/lib/data/user'
import { getFavorites } from '@/lib/data/account'
import AccountPageHeader from '@/components/account-page-header'
import EmptyState from '@/components/empty-state'
import BusinessCard from '@/components/business-card'
import styles from '../account-page.module.css'
import motionStyles from '../engagement-motion.module.css'

export default async function FavoritesPage() {
  const session = await getUserSession()
  if (!session) redirect('/auth?next=/account/favorites')

  const favorites = await getFavorites(session.userId)

  return (
    <div>
      <div className={motionStyles.favoritesIdentityScene} data-eah-scene="favorites-identity">
        <AccountPageHeader
          title="المفضلات"
          description={`${favorites.length.toLocaleString('ar-EG')} نشاط محفوظ`}
        />
      </div>
      {favorites.length === 0 ? (
        <div className={motionStyles.emptyScene} data-eah-scene="favorites-empty">
          <EmptyState
            Icon={CrownGoldIcon}
            title="مفيش أنشطة محفوظة لسه"
            description="احفظ الأنشطة اللي بتحبها عشان ترجعلها بسرعة — اضغط قلب في أي نشاط"
            ctaHref="/explore"
            ctaLabel="اكتشف أنشطة"
            variant="warning"
          />
        </div>
      ) : (
        <ul
          className={styles.grid + ' ' + motionStyles.favoritesCollectionScene}
          data-eah-scene="favorites-collection"
          aria-label="الأنشطة المحفوظة"
        >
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
