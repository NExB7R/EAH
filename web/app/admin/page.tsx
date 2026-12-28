import Link from 'next/link'
import {
  StoreIcon,
  CrownGoldIcon,
  FileTextIcon,
  StarIcon,
  UserIcon,
  CheckCircleIcon,
  ClockIcon,
  ArrowLeftIcon,
  ShieldCheckIcon,
  BellIcon,
  AlertIcon,
  SparklesIcon,
  TagIcon,
  BroadcastIcon,
  SettingsIcon,
  TrendingUpIcon,
} from '@/components/icons'
import { getAdminStats, getAdminRecent, getAdminBadges } from '@/lib/data/admin'
import { getAdminOrderFlowStats } from '@/lib/data/admin-orders'
import { expireStaleOrders } from '@/lib/data/orders-expire'
import { autoDeliverDueOrders } from '@/lib/data/orders-auto'
import { getUserSession } from '@/lib/data/user'
import StatCard from '@/components/dashboard/stat-card'
import Panel from '@/components/dashboard/panel'
import ActivityFeed from '@/components/admin/activity-feed'
import AdminAdvisor from '@/components/admin/admin-advisor'
import styles from './page.module.css'

export const dynamic = 'force-dynamic'

type Alert = {
  key: string
  count: number
  label: string
  href: string
  tone: 'orange' | 'gold' | 'teal' | 'purple'
  Icon: React.ComponentType<{ size?: number }>
}

const CONTROL_GROUPS = [
  {
    title: 'الأنشطة والمحتوى',
    items: [
      {
        href: '/admin/businesses/new',
        label: 'إضافة نشاط',
        desc: 'أنشئ صفحة نشاط جديدة',
        Icon: StoreIcon,
      },
      {
        href: '/admin/businesses?status=pending',
        label: 'مراجعة الأنشطة',
        desc: 'اعتماد أو استكمال البيانات',
        Icon: CheckCircleIcon,
      },
      {
        href: '/admin/business-types',
        label: 'التصنيفات',
        desc: 'أنواع الأنشطة والطلبات',
        Icon: TagIcon,
      },
      {
        href: '/admin/featured',
        label: 'المميزون',
        desc: 'ترتيب وإدارة الظهور المميز',
        Icon: CrownGoldIcon,
      },
    ],
  },
  {
    title: 'التشغيل والمتابعة',
    items: [
      {
        href: '/admin/orders',
        label: 'إدارة الطلبات',
        desc: 'تابع حالة الطلبات اليومية',
        Icon: FileTextIcon,
      },
      {
        href: '/admin/users',
        label: 'المستخدمون',
        desc: 'الحسابات والأدوار والحالة',
        Icon: UserIcon,
      },
      {
        href: '/admin/moderation',
        label: 'المراجعة والإشراف',
        desc: 'التقييمات والبلاغات',
        Icon: ShieldCheckIcon,
      },
    ],
  },
  {
    title: 'المواسم والتواصل',
    items: [
      {
        href: '/admin/settings#seasonal-editions',
        label: 'المواسم المصرية',
        desc: 'رمضان، العيد، الكريسماس، والمزيد',
        Icon: SparklesIcon,
      },
      {
        href: '/admin/announcements',
        label: 'الإعلانات',
        desc: 'البانرات ورسائل الواجهة',
        Icon: BroadcastIcon,
      },
      {
        href: '/admin/notifications',
        label: 'مركز الإشعارات',
        desc: 'رسائل المنصة وسجلها',
        Icon: BellIcon,
      },
    ],
  },
  {
    title: 'النظام والتحكم',
    items: [
      {
        href: '/admin/settings',
        label: 'إعدادات المنصة',
        desc: 'التواصل والتشغيل والمواسم',
        Icon: SettingsIcon,
      },
      {
        href: '/admin/studio',
        label: 'استوديو الميزات',
        desc: 'تفعيل الأقسام والنصوص',
        Icon: TrendingUpIcon,
      },
      {
        href: '/admin/health',
        label: 'صحة النظام',
        desc: 'المراقبة وجاهزية التشغيل',
        Icon: AlertIcon,
      },
    ],
  },
]

function formatNumber(value: number): string {
  return value.toLocaleString('ar-EG-u-nu-latn')
}

export default async function AdminDashboard() {
  // Keep order housekeeping on the established, idempotent order workflow.
  void expireStaleOrders().catch((error: unknown) => {
    console.error('[admin-dashboard] order expiry housekeeping failed', error)
  })
  void autoDeliverDueOrders().catch((error: unknown) => {
    console.error('[admin-dashboard] order delivery housekeeping failed', error)
  })

  const [stats, recent, badges, session, orderFlow] = await Promise.all([
    getAdminStats(),
    getAdminRecent(),
    getAdminBadges(),
    getUserSession(),
    getAdminOrderFlowStats(),
  ])

  const allAlerts: Alert[] = [
    {
      key: 'pendingBusinesses',
      count: badges.pendingBusinesses,
      label: 'نشاط بانتظار المراجعة',
      href: '/admin/businesses?status=pending',
      tone: 'orange',
      Icon: StoreIcon,
    },
    {
      key: 'flaggedReviews',
      count: badges.flaggedReviews,
      label: 'تقييم بحاجة مراجعة',
      href: '/admin/moderation',
      tone: 'gold',
      Icon: StarIcon,
    },
    {
      key: 'openReports',
      count: badges.openReports,
      label: 'بلاغ مفتوح',
      href: '/admin/moderation?tab=reports',
      tone: 'purple',
      Icon: ShieldCheckIcon,
    },
    {
      key: 'pendingSubscriptions',
      count: badges.pendingSubscriptions,
      label: 'طلب اشتراك معلق',
      href: '/admin/subscriptions',
      tone: 'teal',
      Icon: CrownGoldIcon,
    },
  ]
  const alerts = allAlerts.filter((alert) => alert.count > 0)
  const alertCount = alerts.reduce((total, alert) => total + alert.count, 0)

  const today = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Africa/Cairo',
  }).format(new Date())

  return (
    <div className={styles.wrap}>
      <section className={styles.welcome} aria-labelledby="admin-welcome-title">
        <div className={styles.welcomeText}>
          <span className={styles.kicker}>مركز قيادة المنصة</span>
          <h1 id="admin-welcome-title" className={styles.welcomeTitle}>
            أهلاً، {session?.displayName || 'مدير المنصة'}
          </h1>
          <p className={styles.welcomeSub}>{today} · نظرة واضحة على الأنشطة والمستخدمين والطلبات</p>
        </div>
        <div className={styles.welcomeActions}>
          <Link href="/admin/businesses/new" className={styles.primaryAction}>
            <StoreIcon size={17} />
            <span>إضافة نشاط</span>
            <ArrowLeftIcon size={14} />
          </Link>
          <Link href="/admin/health" className={styles.secondaryAction}>
            <ShieldCheckIcon size={16} />
            <span>صحة النظام</span>
          </Link>
        </div>
      </section>

      <section className={styles.prioritySection} aria-labelledby="admin-priority-title">
        <header className={styles.sectionHeader}>
          <div>
            <span className={styles.sectionEyebrow}>مركز المتابعة</span>
            <h2 id="admin-priority-title" className={styles.sectionTitle}>
              يحتاج انتباهك
            </h2>
            <p className={styles.sectionDesc}>المهام التي تنتظر مراجعة أو قرارًا إداريًا</p>
          </div>
          <span className={styles.sectionCount}>
            {formatNumber(alertCount)} {alertCount === 1 ? 'مهمة' : 'مهام'}
          </span>
        </header>

        {alerts.length > 0 ? (
          <div className={styles.alertsGrid}>
            {alerts.map(({ key, count, label, href, tone, Icon }) => (
              <Link
                key={key}
                href={href}
                className={[styles.alert, styles['alert_' + tone]].join(' ')}
              >
                <span className={styles.alertIcon} aria-hidden="true">
                  <Icon size={19} />
                </span>
                <span className={styles.alertBody}>
                  <strong>{formatNumber(count)}</strong>
                  <span>{label}</span>
                </span>
                <ArrowLeftIcon size={15} className={styles.alertArrow} aria-hidden="true" />
              </Link>
            ))}
          </div>
        ) : (
          <div className={styles.allClear} role="status">
            <span className={styles.allClearIcon} aria-hidden="true">
              <CheckCircleIcon size={20} />
            </span>
            <div className={styles.allClearText}>
              <strong>لا توجد مهام مراجعة معلّقة الآن</strong>
              <span>
                مؤشرات الأنشطة والتقييمات والبلاغات والاشتراكات لا تعرض عناصر بانتظار قرار.
              </span>
            </div>
            <Link href="/admin/health" className={styles.allClearLink}>
              متابعة النظام
              <ArrowLeftIcon size={13} />
            </Link>
          </div>
        )}
      </section>

      <AdminAdvisor />

      <section aria-labelledby="admin-overview-title">
        <header className={styles.sectionHeader}>
          <div>
            <span className={styles.sectionEyebrow}>صورة عامة</span>
            <h2 id="admin-overview-title" className={styles.sectionTitle}>
              مؤشرات المنصة
            </h2>
            <p className={styles.sectionDesc}>
              إجماليات حالية، مع إظهار الإضافات خلال آخر 24 ساعة عند توفرها
            </p>
          </div>
          <Link href="/admin/analytics" className={styles.sectionLink}>
            التحليلات التفصيلية
            <ArrowLeftIcon size={13} />
          </Link>
        </header>
        <div className={styles.kpiGrid}>
          <StatCard
            icon={StoreIcon}
            label="كل الأنشطة"
            value={stats.totalBusinesses}
            hint={
              recent.newBusinesses > 0
                ? '+' + formatNumber(recent.newBusinesses) + ' خلال 24 ساعة'
                : undefined
            }
            href="/admin/businesses"
            tone="purple"
          />
          <StatCard
            icon={CheckCircleIcon}
            label="أنشطة منشورة"
            value={stats.publishedBusinesses}
            href="/admin/businesses?status=published"
            tone="teal"
          />
          <StatCard
            icon={UserIcon}
            label="المستخدمون"
            value={stats.totalUsers}
            hint={
              recent.newUsers > 0
                ? '+' + formatNumber(recent.newUsers) + ' خلال 24 ساعة'
                : undefined
            }
            href="/admin/users"
            tone="purple"
          />
          <StatCard
            icon={FileTextIcon}
            label="كل الطلبات"
            value={stats.totalOrders}
            hint={
              recent.newOrders > 0
                ? '+' + formatNumber(recent.newOrders) + ' خلال 24 ساعة'
                : undefined
            }
            href="/admin/orders"
            tone="gold"
          />
          <StatCard
            icon={StarIcon}
            label="التقييمات"
            value={stats.totalReviews}
            hint={
              recent.newReviews > 0
                ? '+' + formatNumber(recent.newReviews) + ' خلال 24 ساعة'
                : undefined
            }
            href="/admin/moderation"
            tone="orange"
          />
        </div>
      </section>

      <section aria-labelledby="admin-orders-title">
        <header className={styles.sectionHeader}>
          <div>
            <span className={styles.sectionEyebrow}>متابعة التشغيل</span>
            <h2 id="admin-orders-title" className={styles.sectionTitle}>
              تدفق الطلبات
            </h2>
            <p className={styles.sectionDesc}>حالة الطلبات الحالية وما تم استلامه وتسليمه اليوم</p>
          </div>
          <Link href="/admin/orders" className={styles.sectionLink}>
            إدارة الطلبات
            <ArrowLeftIcon size={13} />
          </Link>
        </header>
        <div className={styles.orderGrid}>
          <StatCard
            icon={FileTextIcon}
            label="طلبات اليوم"
            value={orderFlow.today}
            href="/admin/orders"
            tone="purple"
          />
          <StatCard
            icon={AlertIcon}
            label="بانتظار الرد"
            value={orderFlow.pending}
            href="/admin/orders"
            tone="orange"
          />
          <StatCard
            icon={ClockIcon}
            label="قيد التنفيذ"
            value={orderFlow.in_progress}
            href="/admin/orders"
            tone="gold"
          />
          <StatCard
            icon={CheckCircleIcon}
            label="تم تسليمها اليوم"
            value={orderFlow.delivered_today}
            href="/admin/orders"
            tone="teal"
          />
        </div>
      </section>

      <div className={styles.twoCol}>
        <div className={styles.colMain}>
          <Panel
            title="آخر أحداث المنصة"
            description="حركة الإدارة المسجّلة في سجل المنصة"
            action={{ label: 'سجل التدقيق', href: '/admin/audit' }}
          >
            <ActivityFeed />
          </Panel>
        </div>
        <aside className={styles.colSide}>
          <Panel title="مركز التحكم السريع" description="كل أدوات الإدارة مرتّبة حسب القسم">
            <div className={styles.quickGroups}>
              {CONTROL_GROUPS.map((group) => (
                <div key={group.title} className={styles.quickGroup}>
                  <span className={styles.quickGroupTitle}>{group.title}</span>
                  <ul className={styles.quickList}>
                    {group.items.map(({ href, label, desc, Icon }) => (
                      <li key={href}>
                        <Link href={href} className={styles.quickLink}>
                          <span className={styles.quickIcon} aria-hidden="true">
                            <Icon size={17} />
                          </span>
                          <span className={styles.quickText}>
                            <span className={styles.quickLabel}>{label}</span>
                            <span className={styles.quickDesc}>{desc}</span>
                          </span>
                          <ArrowLeftIcon
                            size={13}
                            className={styles.quickArrow}
                            aria-hidden="true"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Panel>
        </aside>
      </div>
    </div>
  )
}
