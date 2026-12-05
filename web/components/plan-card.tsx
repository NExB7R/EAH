import Link from 'next/link'
import {
  CrownGoldIcon,
  TrendingUpIcon,
  StoreIcon,
  GiftIcon,
  CheckCircleIcon,
  ArrowLeftIcon,
  SparklesIcon,
} from './icons'
import type { SubscriptionPlan, PlanFeatureKey } from '@/lib/data/subscriptions'
import { FEATURE_LABEL } from '@/lib/data/subscriptions'
import { SELLER_TRIAL_PLAN_CODE } from '@/lib/subscription-policy'
import styles from './plan-card.module.css'

type Props = {
  plan: SubscriptionPlan
  ctaHref: string
  ctaLabel: string
  trialAvailable?: boolean
}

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

export default function PlanCard({ plan, ctaHref, ctaLabel, trialAvailable = false }: Props) {
  const isFree = plan.price_egp === 0
  const hasFullStats = plan.features.includes('full_stats')
  const hasBusinessSupport = plan.features.includes('dedicated_support')
  const hasFeaturedPlacement = plan.features.includes('featured_badge')

  const Icon = hasBusinessSupport
    ? StoreIcon
    : hasFullStats
      ? TrendingUpIcon
      : hasFeaturedPlacement
        ? CrownGoldIcon
        : GiftIcon

  const durationLabel = getDurationLabel(plan.duration_days)
  const safeDescription = plan.description?.replace(/مجاناً للأبد|مجانًا للأبد/g, 'مجانًا')

  return (
    <div className={`${styles.card} ${isFree ? styles.free : ''}`}>
      {isFree && <span className={styles.freeRibbon}>مجانًا</span>}

      <div className={styles.head}>
        <span className={styles.icon}>
          <Icon size={26} />
        </span>
        <h3 className={styles.name}>{plan.name_ar}</h3>
        {safeDescription && <p className={styles.desc}>{safeDescription}</p>}
      </div>

      <div className={styles.priceWrap}>
        {isFree ? (
          <span className={styles.priceFree}>
            <SparklesIcon size={22} />0 ج.م
          </span>
        ) : (
          <>
            <span className={styles.price}>{plan.price_egp}</span>
            <span className={styles.currency}>ج.م</span>
          </>
        )}
        <span className={styles.period}>
          {isFree ? 'دون رسوم اشتراك' : `السعر كامل مدة ${durationLabel}`}
        </span>
      </div>

      {trialAvailable &&
        plan.code === SELLER_TRIAL_PLAN_CODE &&
        Number.isInteger(plan.trial_days) &&
        plan.trial_days > 0 &&
        plan.trial_days <= 365 &&
        !isFree && (
        <div className={styles.trial}>
          ✨ تجربة لمرة واحدة لمدة {plan.trial_days} يومًا بعد نشر النشاط وبدء التجربة
        </div>
      )}

      {isFree && <div className={styles.freeNote}>بدون رسوم اشتراك أو بطاقة دفع</div>}

      <ul className={styles.features}>
        {plan.features.map((key: PlanFeatureKey) => (
          <li key={key} className={styles.feature}>
            <CheckCircleIcon size={16} />
            <span>{FEATURE_LABEL[key]}</span>
          </li>
        ))}
      </ul>

      {hasFullStats && (
        <div className={`${styles.extras} ${styles.extraAI}`}>
          <SparklesIcon size={14} />
          <span>مساعد EAH الذكي والتقارير المتقدمة</span>
        </div>
      )}

      <Link href={ctaHref} className={styles.cta}>
        <span>{ctaLabel}</span>
        <ArrowLeftIcon size={16} />
      </Link>
    </div>
  )
}
