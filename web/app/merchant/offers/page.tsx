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
      <AccountPageHeader
        title="العروض"
        description={`${offers.length} عرض، يمكنك إدارة النشر والإيقاف من هنا`}
      />
      {canManageOffers ? (
        <OfferForm />
      ) : (
        <section className={styles.locked} aria-labelledby="offers-lock-title">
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
        <EmptyState
          Icon={GiftIcon}
          title="مفيش عروض لسه"
          description={
            canManageOffers
              ? 'انشر عرضك، وسنحاول إشعار المتابعين حسب تفضيلاتهم وتوفر خدمة الإشعارات.'
              : 'لا توجد عروض بعد؛ يمكنك الاطلاع على الباقات لمعرفة متطلبات استخدام الميزة.'
          }
        />
      ) : (
        <OfferList offers={offers} />
      )}
    </div>
  )
}
