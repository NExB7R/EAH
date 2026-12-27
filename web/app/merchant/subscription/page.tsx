import Link from 'next/link'
import { redirect } from 'next/navigation'
import {
  CrownGoldIcon,
  CheckCircleIcon,
  AlertIcon,
  ArrowLeftIcon,
  GiftIcon,
  SparklesIcon,
} from '@/components/icons'
import { getUserSession } from '@/lib/data/user'
import { getMyBusiness, getMySubscription } from '@/lib/data/merchant'
import { getSubscriptionPlans, FEATURE_LABEL } from '@/lib/data/subscriptions'
import { getSubscriptionExpiryState } from '@/lib/data/subscription-expiry'
import type { PlanFeatureKey } from '@/lib/data/subscriptions'
import AccountPageHeader from '@/components/account-page-header'
import EmptyState from '@/components/empty-state'
import SubscribeButton from './subscribe-button'
import StartTrialButton from './start-trial-button'
import { SELLER_TRIAL_PLAN_CODE } from '@/lib/subscription-policy'
import styles from './subscription.module.css'

export const dynamic = 'force-dynamic'

function getDurationLabel(days: number): string {
  switch (days) {
    case 30:
      return 'شهر واحد'
    case 90:
      return '3 شهور'
    case 180:
      return '6 شهور'
    case 365:
      return 'سنة واحدة'
    case 3650:
      return '10 سنوات'
    default:
      return `${days} يوم`
  }
}

export default async function MerchantSubscriptionPage() {
  const session = await getUserSession()
  if (!session) redirect('/auth?next=/merchant/subscription')

  const business = await getMyBusiness(session.userId)
  if (!business) redirect('/merchant')

  const [subscription, plans] = await Promise.all([
    getMySubscription(business.id),
    getSubscriptionPlans(),
  ])

  const isPending = subscription?.status === 'pending'
  // eslint-disable-next-line react-hooks/purity -- server component, runs per request
  const nowMs = Date.now()
  const expiryState = getSubscriptionExpiryState(
    {
      status: subscription?.status ?? 'none',
      isTrial: subscription?.is_trial ?? false,
      planCode: subscription?.plan?.code ?? null,
      expiresAt: subscription?.expires_at ?? null,
    },
    nowMs,
  )
  const { isExpired, isPermanentBasic, daysLeft } = expiryState
  const currentCode = isExpired ? 'basic' : (subscription?.plan?.code ?? 'basic')

  const isTrial = !isExpired && (subscription?.is_trial || subscription?.status === 'trial')
  const isBasic = isExpired || currentCode === 'basic'
  const sellerTrialPlan = plans.find(
    (plan) =>
      plan.code === SELLER_TRIAL_PLAN_CODE &&
      plan.price_egp > 0 &&
      Number.isInteger(plan.trial_days) &&
      plan.trial_days > 0 &&
      plan.trial_days <= 365 &&
      plan.features.includes('offers_gallery'),
  )
  const basicFeatures = new Set(plans.find((plan) => plan.code === 'basic')?.features ?? [])
  const sellerTrialFeatureLabels = sellerTrialPlan
    ? sellerTrialPlan.features
        .filter((feature) => !basicFeatures.has(feature))
        .map((feature) => FEATURE_LABEL[feature])
        .filter(Boolean)
    : []

  return (
    <div className={styles.page}>
      <AccountPageHeader title="الاشتراك" description="باقتك الحالية + خيارات الترقية" />

      {/* Current plan card */}
      <div className={styles.currentCard}>
        <div className={styles.currentGlow} aria-hidden />
        <div className={styles.currentBody}>
          <span className={styles.currentIcon}>
            <CrownGoldIcon size={24} />
          </span>
          <div className={styles.currentInfo}>
            <span className={styles.currentLabel}>
              {isPending
                ? 'طلب اشتراك بانتظار المراجعة'
                : isExpired
                  ? 'انتهت مدة الباقة السابقة'
                  : isTrial
                    ? 'تجربتك الحالية'
                    : 'باقتك الحالية'}
            </span>
            <span className={styles.currentName}>
              {isExpired
                ? 'الباقة الأساسية متاحة — يمكنك طلب باقة جديدة'
                : (subscription?.plan?.name_ar ?? 'بدون اشتراك')}
            </span>
            {subscription && (
              <div className={styles.currentMeta}>
                {isPending ? (
                  <span className={`${styles.chip} ${styles.chipWarn}`}>
                    <AlertIcon size={11} />
                    في انتظار اعتماد الأدمن
                  </span>
                ) : isExpired ? (
                  <span className={`${styles.chip} ${styles.chipWarn}`}>
                    <AlertIcon size={11} />
                    انتهت المدة — يمكنك طلب التجديد
                  </span>
                ) : (
                  <>
                    {isTrial && (
                      <span className={`${styles.chip} ${styles.chipTrial}`}>
                        <GiftIcon size={11} />
                        تجربة مجانية
                      </span>
                    )}
                    {isPermanentBasic ? (
                      <span className={styles.chip}>
                        <CheckCircleIcon size={11} />
                        الباقة الأساسية مجانية ودائمة
                      </span>
                    ) : (
                      <span
                        className={`${styles.chip} ${(daysLeft ?? 0) < 7 ? styles.chipWarn : ''}`}
                      >
                        <AlertIcon size={11} />
                        باقي {daysLeft ?? 0} يوم
                      </span>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
          {!isBasic && (
            <Link href="/pricing" className={styles.upgradeBtn}>
              <span>ترقية</span>
              <ArrowLeftIcon size={14} />
            </Link>
          )}
        </div>
      </div>

      {/* زر بدء التجربة — لو النشاط مقدرش يبدأها قبل كده ولسه مش في تجربة */}
      {subscription?.trial_available &&
        !isTrial &&
        !subscription.pending_request &&
        business.name &&
        sellerTrialPlan &&
        sellerTrialFeatureLabels.length > 0 && (
          <StartTrialButton
            businessName={business.name}
            trialDays={sellerTrialPlan.trial_days}
            featureLabels={sellerTrialFeatureLabels}
          />
        )}

      {subscription?.pending_request && !isPending && (
        <div className={styles.trialMsg} role="status">
          <span className={styles.trialMsgIcon}>
            <AlertIcon size={20} />
          </span>
          <div className={styles.trialMsgBody}>
            <strong>طلب ترقية قيد المراجعة</strong>
            <p>
              طلب باقة {subscription.pending_request.plan_name_ar} بقيمة{' '}
              {subscription.pending_request.price_egp.toLocaleString('ar-EG-u-nu-latn')} ج.م وصل
              للإدارة، وباقتك الحالية تفضل فعالة لحد ما الطلب يتراجع.
            </p>
          </div>
        </div>
      )}

      {/* Trial conversion reminder — no review or social post is required */}
      {isTrial && daysLeft !== null && daysLeft <= 15 && (
        <div className={styles.trialMsg}>
          <span className={styles.trialMsgIcon}>
            <SparklesIcon size={20} />
          </span>
          <div className={styles.trialMsgBody}>
            <strong>تجربتك قربت تخلص</strong>
            <p>
              فاضل {daysLeft} يوم. قارن الباقات لو المزايا مفيدة لنشاطك؛ وعند انتهاء التجربة يرجع
              النشاط تلقائيًا للباقة الأساسية من غير حذف صفحته أو بياناته، ومن غير أي خصم تلقائي.
            </p>
          </div>
          <Link href="/pricing" className={styles.trialMsgBtn}>
            قارن الباقات
          </Link>
        </div>
      )}

      {/* Plans comparison */}
      <h2 className={styles.plansTitle}>الباقات المتاحة</h2>
      {plans.length === 0 ? (
        <EmptyState
          Icon={CrownGoldIcon}
          title="الباقات لسه مش متاحة"
          description="الباقات هتظهر هنا أول ما يتم تفعيلها من الإدارة"
        />
      ) : (
        <div className={styles.plansGrid}>
          {plans.map((plan) => {
            const isCurrent = plan.code === currentCode
            const isFree = plan.price_egp === 0

            return (
              <div
                key={plan.id}
                className={`${styles.planCard} ${isCurrent ? styles.planCurrent : ''} ${isFree ? styles.planFree : ''}`}
              >
                <div className={styles.planHead}>
                  <h3 className={styles.planName}>{plan.name_ar}</h3>
                  {isCurrent && <span className={styles.planBadge}>باقتك الحالية</span>}
                </div>

                <div className={styles.planPrice}>
                  {isFree ? (
                    <span className={styles.freeText}>
                      {plan.code === 'basic' ? 'مجاناً — دائم' : 'مجاناً'}
                    </span>
                  ) : (
                    <>
                      <span className={styles.price}>{plan.price_egp}</span>
                      <span className={styles.currency}>
                        ج.م — كامل مدة {getDurationLabel(plan.duration_days)}
                      </span>
                    </>
                  )}
                </div>

                <ul className={styles.planFeatures}>
                  {plan.features.slice(0, 5).map((f: PlanFeatureKey) => (
                    <li key={f}>
                      <CheckCircleIcon size={14} />
                      <span>{FEATURE_LABEL[f]}</span>
                    </li>
                  ))}
                </ul>

                {!isCurrent && !isFree && (
                  <SubscribeButton planCode={plan.code} planName={plan.name_ar} isFree={false} />
                )}
                {isFree && !isCurrent && (
                  <span className={styles.planBadge}>الباقة الأساسية متاحة بدون طلب اشتراك</span>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
