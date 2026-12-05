import AccountPageHeader from '@/components/account-page-header'
import { EyeIcon, TrendingUpIcon, TargetIcon, GlobeIcon, StoreIcon } from '@/components/icons'
import {
  getAnalyticsSummary,
  getTopPages,
  getTopBusinesses,
  getReferrers,
  getDevices,
  getDailyViews,
  getPeriodDelta,
} from '@/lib/data/admin'
import { getGrowthMetrics } from '@/lib/data/growth-metrics'
import AnalyticsTabs from './analytics-tabs'
import ViewChart from './view-chart'
import styles from './analytics.module.css'

export const dynamic = 'force-dynamic'

const DEVICE_LABEL: Record<string, string> = {
  mobile: 'موبايل',
  tablet: 'تابلت',
  desktop: 'كمبيوتر',
  unknown: 'غير معروف',
}

function fmt(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`
  return n.toLocaleString('ar-EG')
}

export default async function AdminAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>
}) {
  const params = await searchParams
  const days = Math.min(90, Math.max(1, parseInt(params.days ?? '30', 10) || 30))

  const [
    summary,
    daily,
    delta,
    topPages,
    topBiz,
    referrers,
    devices,
    growth,
  ] = await Promise.all([
    getAnalyticsSummary(),
    getDailyViews(days),
    getPeriodDelta(days),
    getTopPages(days, 8),
    getTopBusinesses(days, 8),
    getReferrers(days, 6),
    getDevices(days),
    getGrowthMetrics(days),
  ])

  const totalDevices = devices.reduce((s, d) => s + d.count, 0) || 1
  const totalRefs = referrers.reduce((s, r) => s + r.count, 0) || 1

  return (
    <div>
      <AccountPageHeader
        title="التحليلات"
        description={`نظرة شاملة على زوار المنصة — آخر ${days} يوم`}
      />

      <AnalyticsTabs />

      {/* ─── Real acquisition and monetization signals ─── */}
      <section className={styles.growthSection} aria-labelledby="growth-signals-title">
        <header className={styles.growthHead}>
          <div>
            <h2 id="growth-signals-title" className={styles.growthTitle}>
              مؤشرات النمو والتفعيل
            </h2>
            <p className={styles.growthDescription}>
              أحداث فعلية من قاعدة البيانات — وليست توقعات أو أرقامًا تسويقية
            </p>
          </div>
          <span className={styles.growthPeriod}>آخر {growth.periodDays} يوم</span>
        </header>

        <div className={styles.growthGrid}>
          <GrowthMetric
            label="أنشطة جديدة"
            value={fmt(growth.supply.newBusinesses)}
            hint="سجلات أنشطة غير QA أُنشئت خلال الفترة"
          />
          <GrowthMetric
            label="نسبة نشر الأنشطة الجديدة"
            value={
              growth.supply.publishedShare === null ? '—' : `${growth.supply.publishedShare}%`
            }
            hint={`${fmt(growth.supply.newPublishedBusinesses)} من ${fmt(growth.supply.newBusinesses)} نشاطًا جديدًا منشور حاليًا`}
            tone="gold"
          />
          <GrowthMetric
            label="أنشطة منشورة حاليًا"
            value={fmt(growth.supply.publishedBusinessesNow)}
            hint="المتاح منها للظهور العام، باستبعاد أنشطة QA"
            tone="gold"
          />
          <GrowthMetric
            label="أنشطة منشورة ومرتبطة ببايع"
            value={fmt(growth.supply.ownedPublishedBusinessesNow)}
            hint="قاعدة العرض القابلة للإدارة والتفعيل"
          />
          <GrowthMetric
            label="حسابات بايع جديدة"
            value={fmt(growth.supply.newMerchants)}
            hint="أدوار بايع أُنشئت خلال الفترة"
          />
          <GrowthMetric
            label="حسابات مشتري جديدة"
            value={fmt(growth.supply.newCustomers)}
            hint="أدوار مشتري أُنشئت خلال الفترة"
          />
          <GrowthMetric
            label="كشوف بيانات التواصل"
            value={fmt(growth.demand.contactReveals)}
            hint="مرات إظهار قناة هاتف/واتساب؛ لا تعني مكالمات مكتملة"
            tone="teal"
          />
          <GrowthMetric
            label="طلبات جديدة"
            value={fmt(growth.demand.orders)}
            hint="سجلات طلبات أُنشئت خلال الفترة"
            tone="teal"
          />
          <GrowthMetric
            label="تقييمات جديدة"
            value={fmt(growth.demand.reviews)}
            hint="تقييمات أُنشئت خلال الفترة"
          />
          <GrowthMetric
            label="بدايات التجربة"
            value={
              growth.monetization.trialStarts === null
                ? 'موقوفة'
                : fmt(growth.monetization.trialStarts)
            }
            hint={
              growth.monetization.trialRuntimeReady
                ? 'تجارب باقة مميز التي بدأت في الفترة'
                : 'تنتظر تجهيز مسار الاشتراكات الذري على قاعدة البيانات'
            }
            tone="gold"
          />
          <GrowthMetric
            label="اعتمادات باقات مدفوعة"
            value={fmt(growth.monetization.paidPlanApprovals)}
            hint="اعتمادات لخطط مدفوعة؛ لا تعني أن التحصيل المالي مسجل"
            tone="gold"
          />
        </div>

        <div className={styles.growthNotes}>
          <p className={styles.growthNote}>
            <strong>قياس الزيارات:</strong> تتبع مشاهدات صفحات الأنشطة غير موصول بعد بمصدر أحداث موثوق؛ لن نعرض صفرًا مضللًا أو نحسب معدل تحويل الزيارة إلى تواصل قبل توصيله.
          </p>
          <p className={styles.growthNote}>
            <strong>الإعلانات:</strong> عرض الإعلانات الحالي لا يثبت مرات الظهور أو النقرات؛ دورة الحملات والقياس الآمن ما زالت غير مكتملة.
          </p>
          <p className={styles.growthNote}>
            <strong>الإيراد:</strong> لا يوجد تحصيل إلكتروني/سجل مدفوعات موصول. موافقة الأدمن على الباقة ليست رقم إيراد، لذلك لن نحسب قيمة مالية غير مثبتة.
          </p>
        </div>
      </section>

      {/* ─── Stats ─── */}
      <section className={styles.statsGrid}>
        <div className={styles.statCard}>
          <span className={styles.statIcon}>
            <EyeIcon size={20} />
          </span>
          <div className={styles.statHead}>
            <span className={styles.statValue}>{fmt(delta.viewsCurrent)}</span>
            <DeltaBadge pct={delta.deltaPct} />
          </div>
          <span className={styles.statLabel}>مشاهدات ({days} يوم)</span>
          <span className={styles.statSub}>{fmt(delta.uniquesCurrent)} زائر فريد</span>
        </div>

        <div className={styles.statCard}>
          <span className={`${styles.statIcon} ${styles.iconPurple}`}>
            <TrendingUpIcon size={20} />
          </span>
          <div className={styles.statHead}>
            <span className={styles.statValue}>{fmt(summary.viewsToday)}</span>
          </div>
          <span className={styles.statLabel}>مشاهدات اليوم</span>
          <span className={styles.statSub}>{fmt(summary.uniquesToday)} زائر</span>
        </div>

        <div className={styles.statCard}>
          <span className={`${styles.statIcon} ${styles.iconGold}`}>
            <TargetIcon size={20} />
          </span>
          <div className={styles.statHead}>
            <span className={styles.statValue}>{fmt(summary.viewsMonth)}</span>
          </div>
          <span className={styles.statLabel}>آخر 30 يوم</span>
          <span className={styles.statSub}>{fmt(summary.uniquesMonth)} زائر فريد</span>
        </div>
      </section>

      {/* ─── Chart ─── */}
      <section className={styles.panel}>
        <header className={styles.panelHead}>
          <TrendingUpIcon size={18} />
          <h3 className={styles.panelTitle}>المشاهدات اليومية</h3>
          <span className={styles.panelHint}>آخر {days} يوم</span>
        </header>
        <ViewChart data={daily} />
      </section>

      {/* ─── Two-col: pages + businesses ─── */}
      <div className={styles.twoCol}>
        <section className={styles.panel}>
          <header className={styles.panelHead}>
            <TrendingUpIcon size={18} />
            <h3 className={styles.panelTitle}>أكثر الصفحات زيارة</h3>
            <span className={styles.panelHint}>آخر {days} يوم</span>
          </header>
          {topPages.length === 0 ? (
            <p className={styles.empty}>مفيش بيانات لسه</p>
          ) : (
            <ul className={styles.list}>
              {topPages.map((p, i) => {
                const max = topPages[0]?.count ?? 1
                const pct = Math.round((p.count / max) * 100)
                return (
                  <li key={p.path} className={styles.listItem}>
                    <span className={styles.rank}>{i + 1}</span>
                    <div className={styles.itemBody}>
                      <div className={styles.itemHead}>
                        <code className={styles.path}>{p.path}</code>
                        <span className={styles.count}>{p.count}</span>
                      </div>
                      <div className={styles.bar}>
                        <div className={styles.barFill} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section className={styles.panel}>
          <header className={styles.panelHead}>
            <StoreIcon size={18} />
            <h3 className={styles.panelTitle}>أكثر الأنشطة زيارة</h3>
            <span className={styles.panelHint}>آخر {days} يوم</span>
          </header>
          {topBiz.length === 0 ? (
            <p className={styles.empty}>مفيش بيانات لسه</p>
          ) : (
            <ul className={styles.list}>
              {topBiz.map((b, i) => {
                const max = topBiz[0]?.count ?? 1
                const pct = Math.round((b.count / max) * 100)
                return (
                  <li key={b.id} className={styles.listItem}>
                    <span className={styles.rank}>{i + 1}</span>
                    <div className={styles.itemBody}>
                      <div className={styles.itemHead}>
                        <a href={`/businesses/${b.slug}`} className={styles.bizName}>
                          {b.name}
                        </a>
                        <span className={styles.count}>{b.count}</span>
                      </div>
                      <div className={styles.bar}>
                        <div
                          className={`${styles.barFill} ${styles.barGold}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>

      {/* ─── Two-col: referrers + devices ─── */}
      <div className={styles.twoCol}>
        <section className={styles.panel}>
          <header className={styles.panelHead}>
            <GlobeIcon size={18} />
            <h3 className={styles.panelTitle}>مصادر الزيارات</h3>
          </header>
          {referrers.length === 0 ? (
            <p className={styles.empty}>مفيش بيانات لسه</p>
          ) : (
            <ul className={styles.pieList}>
              {referrers.map((r) => {
                const pct = Math.round((r.count / totalRefs) * 100)
                return (
                  <li key={r.referrer} className={styles.pieItem}>
                    <div className={styles.pieInfo}>
                      <span className={styles.pieLabel}>{r.referrer}</span>
                      <span className={styles.piePct}>{pct}%</span>
                    </div>
                    <div className={styles.bar}>
                      <div className={styles.barFill} style={{ width: `${pct}%` }} />
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section className={styles.panel}>
          <header className={styles.panelHead}>
            <TargetIcon size={18} />
            <h3 className={styles.panelTitle}>الأجهزة</h3>
          </header>
          {devices.length === 0 ? (
            <p className={styles.empty}>مفيش بيانات لسه</p>
          ) : (
            <ul className={styles.pieList}>
              {devices.map((d) => {
                const pct = Math.round((d.count / totalDevices) * 100)
                return (
                  <li key={d.device} className={styles.pieItem}>
                    <div className={styles.pieInfo}>
                      <span className={styles.pieLabel}>{DEVICE_LABEL[d.device] ?? d.device}</span>
                      <span className={styles.piePct}>{pct}%</span>
                    </div>
                    <div className={styles.bar}>
                      <div
                        className={`${styles.barFill} ${styles.barTeal}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}

type GrowthMetricProps = {
  label: string
  value: string
  hint: string
  tone?: 'purple' | 'gold' | 'teal'
}

function GrowthMetric({ label, value, hint, tone = 'purple' }: GrowthMetricProps) {
  const toneClass =
    tone === 'gold'
      ? styles.growthValueGold
      : tone === 'teal'
        ? styles.growthValueTeal
        : ''

  return (
    <article className={styles.growthCard}>
      <span className={`${styles.growthValue} ${toneClass}`}>{value}</span>
      <strong className={styles.growthLabel}>{label}</strong>
      <span className={styles.growthHint}>{hint}</span>
    </article>
  )
}

// ─── Delta Badge ───
function DeltaBadge({ pct }: { pct: number }) {
  const tone = pct > 0 ? styles.deltaUp : pct < 0 ? styles.deltaDown : styles.deltaNeutral
  const arrow = pct > 0 ? '↑' : pct < 0 ? '↓' : '·'
  return (
    <span className={`${styles.delta} ${tone}`}>
      {arrow} {Math.abs(pct)}%
    </span>
  )
}
