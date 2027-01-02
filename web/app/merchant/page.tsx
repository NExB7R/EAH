import Link from 'next/link'
import { redirect } from 'next/navigation'
import {
  StoreIcon,
  CrownGoldIcon,
  FileTextIcon,
  StarIcon,
  ClockIcon,
  EyeIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  AlertIcon,
  GiftIcon,
  TagIcon,
  SettingsIcon,
  ShareIcon,
  SparklesIcon,
} from '@/components/icons'
import { getUserSession } from '@/lib/data/user'
import {
  getMyBusiness,
  getMerchantStats,
  getMySubscription,
  getMerchantOrderFlow,
} from '@/lib/data/merchant'
import StatCard from '@/components/dashboard/stat-card'
import { getSubscriptionExpiryState } from '@/lib/data/subscription-expiry'
import styles from './merchant-page.module.css'
import motionStyles from './merchant-motion.module.css'

type Alert = {
  key: string
  title: string
  description: string
  href: string
  Icon: React.ComponentType<{ size?: number }>
  tone: 'orange' | 'gold' | 'purple' | 'teal'
}

const QUICK_ACTIONS = [
  { href: '/merchant/orders', label: 'الطلبات', desc: 'إدارة الطلبات', Icon: FileTextIcon },
  {
    href: '/merchant/orders/settings',
    label: 'إعدادات الطلبات',
    desc: 'استلام + ETA',
    Icon: ClockIcon,
  },
  { href: '/merchant/offers', label: 'العروض', desc: 'خصوماتك', Icon: TagIcon },
  { href: '/merchant/qr', label: 'رمز الاستجابة السريعة', desc: 'كود نشاطك', Icon: ShareIcon },
  { href: '/merchant/insights', label: 'التحليلات', desc: 'تقارير ذكية', Icon: SparklesIcon },
  { href: '/merchant/settings', label: 'الإعدادات', desc: 'تخصيص النشاط', Icon: SettingsIcon },
  { href: '/merchant/subscription', label: 'الاشتراك', desc: 'الباقة', Icon: CrownGoldIcon },
]

export default async function MerchantDashboard() {
  const session = await getUserSession()
  if (!session) redirect('/auth?next=/merchant')

  const business = await getMyBusiness(session.userId)

  if (!business) {
    return (
      <div className={styles.empty}>
        <span className={styles.emptyIcon} aria-hidden="true">
          <StoreIcon size={48} />
        </span>
        <h1 className={styles.emptyTitle}>لسه مسجلتش نشاط</h1>
        <p className={styles.emptyText}>سجّل نشاطك مجاناً — تطبيقك الخاص على EAH</p>
        <Link href="/merchant/apply" className={styles.emptyCta}>
          <span aria-hidden="true">
            <StoreIcon size={18} />
          </span>
          <span>سجّل نشاطك دلوقتي</span>
        </Link>
      </div>
    )
  }

  const [stats, subscription, orderFlow] = await Promise.all([
    getMerchantStats(business.id),
    getMySubscription(business.id),
    getMerchantOrderFlow(business.id),
  ])

  const statusBadge = business.is_published
    ? { label: 'منشور', tone: 'ok', Icon: CheckCircleIcon }
    : { label: 'تحت المراجعة', tone: 'pending', Icon: AlertIcon }
  const StatusIcon = statusBadge.Icon

  const trial = subscription?.is_trial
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
  const daysLeft = expiryState.daysLeft ?? 0

  // Only show current, actionable notices. Do not infer subscription or publication state.
  const alerts: Alert[] = []

  if (!business.is_published) {
    alerts.push({
      key: 'pending',
      title: 'نشاطك تحت المراجعة',
      description: 'تابع بيانات نشاطك واستكمل أي معلومات مطلوبة للمراجعة.',
      href: '/merchant/business',
      Icon: AlertIcon,
      tone: 'orange',
    })
  }

  if (trial && daysLeft > 0 && daysLeft <= 15) {
    alerts.push({
      key: 'trial',
      title: daysLeft === 1 ? 'التجربة تنتهي خلال يوم' : 'التجربة تنتهي خلال ' + daysLeft + ' يوم',
      description: 'راجع حالة باقتك وخيارات الاشتراك قبل انتهاء التجربة.',
      href: '/merchant/subscription',
      Icon: GiftIcon,
      tone: 'gold',
    })
  } else if (subscription && expiryState.isExpired) {
    alerts.push({
      key: 'expired',
      title: 'الاشتراك انتهى',
      description: 'راجع حالة الاشتراك والميزات المتاحة لنشاطك.',
      href: '/merchant/subscription',
      Icon: CrownGoldIcon,
      tone: 'orange',
    })
  }

  return (
    <div className={styles.wrap}>
      <section
        className={styles.hero + ' ' + motionStyles.identityScene}
        data-eah-scene="merchant-identity"
        aria-label="ملخص النشاط"
      >
        <div className={styles.heroGlow} aria-hidden="true" />
        <div className={styles.heroBody}>
          <span className={styles.heroIcon} aria-hidden="true">
            <StoreIcon size={28} />
          </span>
          <div className={styles.info}>
            <h1 className={styles.name}>{business.name}</h1>
            <div className={styles.chips} role="group" aria-label="حالة النشاط وملخصه">
              <span className={styles.chip + ' ' + styles[statusBadge.tone]}>
                <span aria-hidden="true">
                  <StatusIcon size={12} />
                </span>
                {statusBadge.label}
              </span>
              {subscription?.plan && (
                <span className={styles.chip + ' ' + styles.gold}>
                  <span aria-hidden="true">
                    <CrownGoldIcon size={12} />
                  </span>
                  {subscription.plan.name_ar}
                </span>
              )}
              {business.rating_count > 0 && (
                <span className={styles.chip}>
                  <span aria-hidden="true">
                    <StarIcon size={12} />
                  </span>
                  {business.rating_avg.toFixed(1)} ({business.rating_count})
                </span>
              )}
            </div>
          </div>
          {business.is_published ? (
            <Link href={'/businesses/' + business.slug} className={styles.viewBtn}>
              <span>شوف صفحتي</span>
              <span aria-hidden="true">
                <ArrowLeftIcon size={14} />
              </span>
            </Link>
          ) : (
            <span className={styles.viewBtn} aria-label="الصفحة العامة غير متاحة حتى النشر">
              <span aria-hidden="true">
                <AlertIcon size={14} />
              </span>
              <span>قيد المراجعة</span>
            </span>
          )}
        </div>
      </section>

      {alerts.length > 0 && (
        <section
          className={motionStyles.alertsScene}
          data-eah-scene="merchant-alerts"
          aria-labelledby="merchant-alerts-title"
        >
          <header className={styles.sectionHeader}>
            <h2 id="merchant-alerts-title" className={styles.sectionTitle}>
              يحتاج انتباهك
            </h2>
            <span className={styles.sectionHint}>
              {alerts.length.toLocaleString('ar-EG')} تنبيه
            </span>
          </header>
          <div className={styles.alertsGrid}>
            {alerts.map(({ key, title, description, href, Icon, tone }) => (
              <Link key={key} href={href} className={styles.alert + ' ' + styles['alert_' + tone]}>
                <span className={styles.alertIcon} aria-hidden="true">
                  <Icon size={16} />
                </span>
                <span className={styles.alertBody}>
                  <strong>{title}</strong>
                  <span>{description}</span>
                </span>
                <span className={styles.alertArrow} aria-hidden="true">
                  <ArrowLeftIcon size={13} />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section
        className={motionStyles.ordersScene}
        data-eah-scene="merchant-order-flow"
        aria-labelledby="merchant-orders-title"
      >
        <header className={styles.sectionHeader}>
          <h2 id="merchant-orders-title" className={styles.sectionTitle}>
            تدفق الطلبات
          </h2>
          <Link href="/merchant/orders" className={styles.sectionHint} aria-label="عرض كل الطلبات">
            عرض كل الطلبات ←
          </Link>
        </header>
        <div className={styles.kpiGrid}>
          <StatCard
            icon={AlertIcon}
            label="معلقة الآن"
            value={orderFlow.pending}
            href="/merchant/orders"
            tone="orange"
          />
          <StatCard
            icon={ClockIcon}
            label="نشطة الآن"
            value={orderFlow.in_progress}
            href="/merchant/orders"
            tone="gold"
          />
          <StatCard
            icon={FileTextIcon}
            label="طلبات النهاردة"
            value={stats.ordersToday}
            href="/merchant/orders"
            tone="purple"
          />
          <StatCard
            icon={StarIcon}
            label="متوسط التقييم"
            value={orderFlow.avg_rating ?? '—'}
            hint={
              orderFlow.rated_count > 0
                ? orderFlow.rated_count.toLocaleString('ar-EG') + ' تقييم'
                : undefined
            }
            tone="teal"
          />
        </div>
      </section>

      <section
        className={motionStyles.performanceScene}
        data-eah-scene="merchant-performance"
        aria-labelledby="merchant-performance-title"
      >
        <header className={styles.sectionHeader}>
          <h2 id="merchant-performance-title" className={styles.sectionTitle}>
            أداء نشاطك
          </h2>
          <span className={styles.sectionHint}>ملخص المشاهدات والنتائج</span>
        </header>
        <div className={styles.kpiGrid}>
          <StatCard icon={EyeIcon} label="مشاهدات اليوم" value={stats.viewsToday} tone="purple" />
          <StatCard icon={EyeIcon} label="مشاهدات 7 أيام" value={stats.viewsWeek} tone="purple" />
          <StatCard icon={EyeIcon} label="مشاهدات 30 يومًا" value={stats.viewsMonth} tone="purple" />
          <StatCard
            icon={FileTextIcon}
            label="إجمالي الطلبات"
            value={stats.ordersTotal}
            tone="gold"
          />
          <StatCard icon={StarIcon} label="عدد التقييمات" value={stats.reviewsCount} tone="teal" />
        </div>
      </section>

      <section
        className={motionStyles.shortcutsScene}
        data-eah-scene="merchant-shortcuts"
        aria-labelledby="merchant-shortcuts-title"
      >
        <header className={styles.sectionHeader}>
          <h2 id="merchant-shortcuts-title" className={styles.sectionTitle}>
            إجراءات سريعة
          </h2>
        </header>
        <nav className={styles.quickGrid} aria-label="روابط إدارة النشاط">
          {QUICK_ACTIONS.map(({ href, label, desc, Icon }) => (
            <Link key={href} href={href} className={styles.quickCard}>
              <span className={styles.quickIcon} aria-hidden="true">
                <Icon size={20} />
              </span>
              <span className={styles.quickBody}>
                <span className={styles.quickLabel}>{label}</span>
                <span className={styles.quickDesc}>{desc}</span>
              </span>
              <span className={styles.quickArrow} aria-hidden="true">
                <ArrowLeftIcon size={13} />
              </span>
            </Link>
          ))}
        </nav>
      </section>
    </div>
  )
}
