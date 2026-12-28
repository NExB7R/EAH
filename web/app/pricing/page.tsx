import type { Metadata } from 'next'
import { buildPublicPageSocialMetadata } from '@/lib/seo/static-page-metadata'
import Link from 'next/link'
import {
  GiftIcon,
  CrownGoldIcon,
  CheckCircleIcon,
  ShieldCheckIcon,
  TrendingUpIcon,
  HeartIcon,
} from '@/components/icons'
import SecondaryHero from '@/components/secondary-hero'
import PlanCard from '@/components/plan-card'
import { getSubscriptionPlans } from '@/lib/data/subscriptions'
import { getUserSession } from '@/lib/data/user'
import { getMyBusiness } from '@/lib/data/merchant'
import { isAtomicSubscriptionRuntimeReady } from '@/lib/data/subscription-runtime'
import { getSellerTrialDisplayDays, SELLER_TRIAL_PLAN_CODE } from '@/lib/subscription-policy'
import styles from './pricing.module.css'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'الباقات',
  description: 'قارن أسعار ومدد ومزايا باقات EAH للأنشطة المحلية.',
  ...buildPublicPageSocialMetadata(
    '/pricing',
    'الباقات',
    'قارن أسعار ومدد ومزايا باقات EAH للأنشطة المحلية.',
  ),
}

export default async function PricingPage() {
  const session = await getUserSession()
  const [plans, business, trialRuntimeReady] = await Promise.all([
    getSubscriptionPlans(),
    session ? getMyBusiness(session.userId) : Promise.resolve(null),
    isAtomicSubscriptionRuntimeReady(),
  ])

  const isMerchant = !!business
  const trialPlan = plans.find((plan) => plan.code === SELLER_TRIAL_PLAN_CODE)
  const basicFeatureKeys = new Set(plans.find((plan) => plan.code === 'basic')?.features ?? [])
  const sellerTrialDays = getSellerTrialDisplayDays(
    trialRuntimeReady,
    trialPlan
      ? { isActive: true, priceEgp: trialPlan.price_egp, trialDays: trialPlan.trial_days }
      : null,
    Boolean(trialPlan?.features.includes('offers_gallery')),
    Boolean(trialPlan?.features.some((feature) => !basicFeatureKeys.has(feature))),
  )
  const planCtaHref = isMerchant
    ? '/merchant/subscription'
    : session
      ? '/merchant/apply'
      : '/auth?next=/merchant/apply'

  return (
    <main className={styles.page}>
      <SecondaryHero
        activeKey="merchant"
        title="الباقات"
        Icon={GiftIcon}
        tone="gold"
        count={plans.length}
        countLabel="باقة"
        showNav={false}
      />

      {/* ─── Hero intro ─── */}
      <section className={styles.hero}>
        <div className={styles.heroGlow} aria-hidden />
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>
            ابدأ بنشاطك — <span className={styles.accent}>التسجيل مجاني</span>
          </h1>
          <p className={styles.heroDesc}>
            سجّل نشاطك بدون رسوم تسجيل أو عمولة على الطلبات. بعد اعتماد النشاط ونشره.
            {sellerTrialDays > 0
              ? ` تقدر تبدأ تجربة باقة مميز لمدة ${sellerTrialDays} يومًا مرة واحدة، ثم يرجع نشاطك للمجاني ما لم تختر الاشتراك.`
              : ' تقدر تستمر على الباقة الأساسية مجانًا، وتطلب باقة مدفوعة لاحقًا.'}
          </p>

          <div className={styles.heroPills}>
            <span className={styles.pill}>
              <ShieldCheckIcon size={14} />
              بدون عمولة على الطلبات
            </span>
            <span className={styles.pill}>
              <CheckCircleIcon size={14} />
              صفر رسوم تسجيل
            </span>
            <Link href="/support-palestine" className={styles.pill}>
              <HeartIcon size={14} />
              فلسطين في القلب
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Plans Grid ─── */}
      <section className={styles.plansSection}>
        <div className={styles.plansGrid}>
          {plans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              trialAvailable={sellerTrialDays > 0}
              ctaHref={planCtaHref}
              ctaLabel={
                isMerchant
                  ? plan.price_egp === 0
                    ? 'إدارة الاشتراك'
                    : 'اطلب الباقة دي'
                  : plan.price_egp === 0
                    ? 'سجّل نشاطك مجانًا'
                    : 'سجّل نشاطك أولًا'
              }
            />
          ))}
        </div>
      </section>

      {/* ─── Plan transparency ─── */}
      <section className={styles.noteSection}>
        <div className={styles.note}>
          <span className={styles.noteIcon}>
            <TrendingUpIcon size={22} />
          </span>
          <div className={styles.noteBody}>
            <h3 className={styles.noteTitle}>اختار حسب احتياج نشاطك</h3>
            <p className={styles.noteText}>
              الباقة الأساسية مناسبة للبداية، والباقات المدفوعة تضيف مزايا موضحة داخل كل بطاقة.
              السعر المعروض هو إجمالي مدة الباقة المكتوبة بجواره، وليس سعرًا شهريًا موحدًا.
            </p>
            <p className={styles.noteText}>
              لا توجد عمولة على الطلبات أو مدفوعات تلقائية بعد التجربة. تظل صفحة النشاط وبياناته
              ومؤشرات الأداء الأساسية متاحة مجانًا. التحليلات المتقدمة والتقارير تحتاج باقة تتضمنها.
              التوثيق قرار مستقل بعد مراجعة الأدمن؛ الاشتراك لا يمنح شارة «موثّق» تلقائيًا. و«فلسطين
              في القلب» جزء من هوية EAH؛ أي مبادرة دعم مالي سنعلن تفاصيلها ونسبها بعد اعتماد آلية
              موثقة ونشر ما يثبت التحويل والجهة المستفيدة.
            </p>
          </div>
        </div>
      </section>

      {/* ─── CTA (role-aware) ─── */}
      <section className={styles.ctaSection}>
        {isMerchant ? (
          <>
            <Link href="/merchant/subscription" className={styles.ctaBtn}>
              <CrownGoldIcon size={20} />
              <span>ترقّي باقتك دلوقتي</span>
            </Link>
            <Link href="/merchant" className={styles.ctaSecondary}>
              <span>أو افتح لوحة التحكم ←</span>
            </Link>
          </>
        ) : session ? (
          <>
            <Link href="/merchant/apply" className={styles.ctaBtn}>
              <CrownGoldIcon size={20} />
              <span>سجّل نشاطك، ثم اختار الباقة المناسبة</span>
            </Link>
            <Link href="/advertise" className={styles.ctaSecondary}>
              <span>أو أعلن معانا ←</span>
            </Link>
          </>
        ) : (
          <>
            <Link href="/auth?next=/merchant/apply" className={styles.ctaBtn}>
              <CrownGoldIcon size={20} />
              <span>سجّل حسابك، وابدأ تسجيل نشاطك</span>
            </Link>
            <Link href="/advertise" className={styles.ctaSecondary}>
              <span>أو أعلن معانا ←</span>
            </Link>
          </>
        )}
      </section>
    </main>
  )
}
