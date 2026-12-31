import { redirect } from 'next/navigation'
import Link from 'next/link'
import { GiftIcon } from '@/components/icons'
import { getUserSession } from '@/lib/data/user'
import { getMyBusiness, getMySubscription, getMerchantOffers } from '@/lib/data/merchant'
import { hasActivePaidPlanFeature } from '@/lib/plan-entitlements'
import AccountPageHeader from '@/components/account-page-header'
import EmptyState from '@/components/empty-state'
import OfferForm from './offer-form'
import OfferList from './offer-list'
import styles from './offers.module.css'
import motionStyles from './offers-motion.module.css'

export const dynamic = 'force-dynamic'

export default async function MerchantOffersPage() {
  const session = await getUserSession()
  if (!session) redirect('/auth?next=/merchant/offers')

  const business = await getMyBusiness(session.userId)
  if (!business) redirect('/merchant')

  const [offers, subscription] = await Promise.all([
    getMerchantOffers(business.id),
    getMySubscription(business.id),
  ])
  const canManageOffers = hasActivePaidPlanFeature(
    subscription
      ? {
          status: subscription.status,
          is_trial: subscription.is_trial,
          starts_at: subscription.starts_at || null,
          expires_at: subscription.expires_at || null,
          plan: subscription.plan
            ? {
                price_egp: subscription.plan.price_egp,
                features: subscription.plan.features,
                is_active: subscription.plan.is_active,
              }
            : null,
        }
      : null,
    'offers_gallery',
  )

  return (
    <div>
      <div className={motionStyles.identityScene} data-eah-scene="offers-identity">
        <AccountPageHeader
          title="العروض"
          description={`${offers.length} عرض — يمكنك إدارة النشر والإيقاف من هنا`}
        />
      </div>
      {canManageOffers ? (
        <div className={motionStyles.composerScene} data-eah-scene="offers-composer">
          <OfferForm />
        </div>
      ) : (
        <section
          className={styles.locked + ' ' + motionStyles.lockedScene}
          data-eah-scene="offers-plan-gate"
          aria-labelledby="offers-lock-title"
        >
          <h2 id="offers-lock-title" className={styles.lockedTitle}>
            ميزة العروض تحتاج باقة تتضمن معرض العروض
          </h2>
          <p className={styles.lockedText}>
            يمكنك مشاهدة عروضك الحالية، لكن إنشاء عرض جديد أو إعادة نشر عرض يتطلب اشتراكًا مدفوعًا
            نشطًا يتضمن ميزة العروض.
          </p>
          <Link href="/pricing" className={styles.lockedLink}>
            راجع الباقات المتاحة
          </Link>
        </section>
      )}
      {offers.length === 0 ? (
        <div className={motionStyles.emptyScene} data-eah-scene="offers-empty">
          <EmptyState
            Icon={GiftIcon}
            title="مفيش عروض لسه"
            description={
              canManageOffers
                ? 'انشر عرضك، وسنحاول إشعار المتابعين حسب تفضيلاتهم وتوفر خدمة الإشعارات.'
                : 'لا توجد عروض بعد؛ يمكنك الاطلاع على الباقات لمعرفة متطلبات استخدام الميزة.'
            }
          />
        </div>
      ) : (
        <div className={motionStyles.collectionScene} data-eah-scene="offers-collection">
          <OfferList offers={offers} />
        </div>
      )}
    </div>
  )
}
