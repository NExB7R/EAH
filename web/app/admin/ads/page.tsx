import { TagIcon } from '@/components/icons'
import AccountPageHeader from '@/components/account-page-header'
import EmptyState from '@/components/empty-state'
import { getAdSlots, getAllAds, type AdminAd } from '@/lib/data/ads'
import { getAdminAdSlotPricing } from '@/lib/data/ad-pricing'
import AdsManager from './ads-manager'
import AdsFilters from './ads-filters'
import SlotPriceEditor from './slot-price-editor'
import styles from './ads.module.css'

export const dynamic = 'force-dynamic'

type Stats = {
  pending: number
  active: number
  paused: number
  expired: number
  rejected: number
}

function computeStats(ads: AdminAd[]): Stats {
  return {
    pending: ads.filter((ad) => ad.status === 'pending').length,
    active: ads.filter((ad) => ad.status === 'active').length,
    paused: ads.filter((ad) => ad.status === 'paused').length,
    expired: ads.filter((ad) => ad.status === 'expired').length,
    rejected: ads.filter((ad) => ad.status === 'rejected').length,
  }
}

type SearchParams = { status?: string; q?: string }

export default async function AdminAdsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const statusFilter = params.status ?? 'all'
  const q = (params.q ?? '').trim().toLowerCase()

  const [slotsResult, adsResult, durationPricing] = await Promise.all([
    getAdSlots(),
    getAllAds(),
    getAdminAdSlotPricing(),
  ])
  const slots = slotsResult.ok ? slotsResult.data : []
  const allAds = adsResult.ok ? adsResult.data : []
  const stats = computeStats(allAds)
  const approvedAdsBySlot = new Map<string, number>()
  for (const ad of allAds) {
    if (ad.status === 'active') {
      approvedAdsBySlot.set(ad.slot_id, (approvedAdsBySlot.get(ad.slot_id) ?? 0) + 1)
    }
  }

  let filtered = allAds
  if (statusFilter !== 'all') {
    filtered = filtered.filter((ad) => ad.status === statusFilter)
  }
  if (q) {
    filtered = filtered.filter(
      (ad) => ad.title.toLowerCase().includes(q) || (ad.business_name ?? '').toLowerCase().includes(q),
    )
  }

  const filterCounts = {
    all: allAds.length,
    pending: stats.pending,
    active: stats.active,
    paused: stats.paused,
    expired: stats.expired,
    rejected: stats.rejected,
  }

  return (
    <div>
      <AccountPageHeader
        title="الإعلانات"
        description={
          adsResult.ok
            ? `${allAds.length} إعلان — ${filtered.length} معروض حسب الفلتر الحالي`
            : 'تعذر تحميل بيانات الإعلانات'
        }
      />

      <section className={styles.intro}>
        <span className={styles.introIcon}>
          <TagIcon size={18} />
        </span>
        <p className={styles.introText}>
          راجع محتوى كل طلب وموعده، وثبّت تأكيد الدفع اليدوي قبل التفعيل. أرقام الظهور والنقرات غير
          متاحة بعد، والأسعار الظاهرة هي القيم المحفوظة والمعتمدة فقط.
        </p>
      </section>

      {!slotsResult.ok && (
        <p className={styles.error} role="alert">
          تعذر تحميل أماكن الإعلان؛ لذلك أوقفنا عرض إعدادات الأسعار والسعة بدل عرض أرقام غير مؤكدة.
          حدّث الصفحة وحاول مرة أخرى.
        </p>
      )}

      {adsResult.ok ? (
        <>
          <section className={styles.statsGrid} aria-label="ملخص حالات الإعلانات">
            <div className={`${styles.statCard} ${stats.pending > 0 ? styles.statWarn : ''}`}>
              <span className={styles.statValue}>{stats.pending}</span>
              <span className={styles.statLabel}>بانتظار الموافقة</span>
            </div>
            <div className={`${styles.statCard} ${styles.statOk}`}>
              <span className={styles.statValue}>{stats.active}</span>
              <span className={styles.statLabel}>مفعّل</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statValue}>{stats.paused}</span>
              <span className={styles.statLabel}>متوقف</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statValue}>{stats.rejected}</span>
              <span className={styles.statLabel}>مرفوض</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statValue}>{stats.expired}</span>
              <span className={styles.statLabel}>منتهي</span>
            </div>
          </section>

          {slotsResult.ok && slots.length === 0 && (
            <p className={styles.emptyAds} role="note">لا توجد مساحات إعلانية نشطة حاليًا.</p>
          )}

          {slotsResult.ok && slots.length > 0 && (
            <section className={styles.slotsSection}>
              <h2 className={styles.sectionTitle}>
                الأماكن الإعلانية وإعداد السعر ({slots.length})
              </h2>
              <div className={styles.slotsGrid}>
                {slots.map((slot) => (
                  <SlotPriceEditor
                    key={slot.id}
                    slot={slot}
                    liveAdsCount={approvedAdsBySlot.get(slot.id) ?? 0}
                    durationPrices={durationPricing.prices.filter(
                      (price) => price.slot_id === slot.id,
                    )}
                    durationPricingAvailable={durationPricing.available}
                  />
                ))}
              </div>
            </section>
          )}

          <AdsFilters counts={filterCounts} />

          <section className={styles.adsSection}>
            <h2 className={styles.sectionTitle}>طلبات وإعلانات ({filtered.length})</h2>
            {filtered.length === 0 ? (
              <EmptyState
                Icon={TagIcon}
                title={allAds.length === 0 ? 'مفيش إعلانات' : 'مفيش نتائج للفلتر'}
                description={
                  q
                    ? 'جرّب بحثًا بعنوان الإعلان أو اسم النشاط.'
                    : 'طلبات الإعلانات الجديدة هتظهر هنا للمراجعة.'
                }
              />
            ) : (
              <AdsManager ads={filtered} />
            )}
          </section>
        </>
      ) : (
        <p className={styles.error} role="alert">
          تعذر تحميل بيانات الإعلانات؛ لذلك أخفينا الأعداد وسعة الأماكن بدل عرض أصفار غير دقيقة. حدّث
          الصفحة وحاول مرة أخرى.
        </p>
      )}
    </div>
  )
}
