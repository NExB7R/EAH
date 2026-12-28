import Link from 'next/link'
import { redirect } from 'next/navigation'
import { TagIcon } from '@/components/icons'
import { getUserSession } from '@/lib/data/user'
import { getMyBusiness } from '@/lib/data/merchant'
import { getMyAds, getAdSlots } from '@/lib/data/ads'
import { getActiveAdSlotPricing } from '@/lib/data/ad-pricing'
import AccountPageHeader from '@/components/account-page-header'
import EmptyState from '@/components/empty-state'
import RequestForm from './request-form'
import AdsList from './ads-list'
import styles from './ads.module.css'

export const dynamic = 'force-dynamic'

export default async function MerchantAdsPage() {
  const session = await getUserSession()
  if (!session) redirect('/auth?next=/merchant/ads')

  const business = await getMyBusiness(session.userId)
  if (!business) redirect('/merchant')

  const [adsResult, slotsResult, durationPrices] = await Promise.all([
    getMyAds(business.id),
    getAdSlots(),
    getActiveAdSlotPricing(),
  ])
  const ads = adsResult.ok ? adsResult.data : []
  const slots = slotsResult.ok ? slotsResult.data : []

  return (
    <div>
      <AccountPageHeader
        title="الإعلانات"
        description={
          adsResult.ok
            ? `${ads.length} إعلان، تابع طلباتك ومواعيد العرض من مكان واحد`
            : 'تعذر تحميل إعلاناتك حاليًا'
        }
      />

      <section className={styles.intro}>
        <span className={styles.introIcon}>
          <TagIcon size={20} />
        </span>
        <div className={styles.introBody}>
          <p className={styles.introText}>
            اختار مساحة نشطة، ابعت محتوى الإعلان، وتابع المراجعة والتفعيل هنا. الإعلان لا يظهر قبل
            موافقة الإدارة وتأكيد استلام الدفع يدويًا.
          </p>
          <div className={styles.introLinks}>
            <Link href="/advertise" className={styles.introLink}>
              أماكن الإعلان والأسعار
            </Link>
            <Link href="/contact" className={styles.introLink}>
              مساعدة في الحجز
            </Link>
          </div>
        </div>
      </section>

      {adsResult.ok && slotsResult.ok && (
        <RequestForm slots={slots} durationPrices={durationPrices} businessName={business.name} />
      )}

      {!slotsResult.ok && (
        <p className={styles.error} role="alert">
          تعذر تحميل أماكن الإعلان؛ أوقفنا إرسال طلب جديد مؤقتًا بدل عرض المساحات كأنها غير متاحة.
          حدّث الصفحة، وإذا استمرت المشكلة تواصل مع الإدارة.
        </p>
      )}

      <p className={styles.statsNotice} role="note">
        إحصاءات المشاهدات والنقرات غير متاحة حاليًا؛ لوحة الإعلانات تعرض حالات الطلب ومواعيده فقط.
      </p>

      {!adsResult.ok ? (
        <p className={styles.error} role="alert">
          تعذر تحميل قائمة الإعلانات؛ لذلك أوقفنا إرسال طلب جديد مؤقتًا حتى لا تكرر طلبًا موجودًا لا
          تستطيع رؤيته. حدّث الصفحة، وإذا استمرت المشكلة تواصل مع الإدارة.
        </p>
      ) : ads.length === 0 ? (
        <EmptyState
          Icon={TagIcon}
          title="مفيش إعلانات لسه"
          description={
            !slotsResult.ok
              ? 'تعذر التحقق من إتاحة المساحات الآن؛ حدّث الصفحة أو تواصل مع الإدارة.'
              : slots.length > 0
                ? 'ابدأ بطلب إعلان من المساحات النشطة أعلى الصفحة.'
                : 'تابع صفحة الإعلانات أو تواصل مع الإدارة لمعرفة موعد إتاحة المساحات.'
          }
        />
      ) : (
        <AdsList ads={ads} businessName={business.name} />
      )}
    </div>
  )
}
