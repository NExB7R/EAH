import type { Metadata } from 'next'
import { buildPublicPageSocialMetadata } from '@/lib/seo/static-page-metadata'
import Link from 'next/link'
import {
  TrendingUpIcon,
  TargetIcon,
  HomeIcon,
  GiftIcon,
  CrownGoldIcon,
  CheckCircleIcon,
  ArrowLeftIcon,
} from '@/components/icons'
import SecondaryHero from '@/components/secondary-hero'
import { getAdSlots } from '@/lib/data/subscriptions'
import { getActiveAdSlotPricing } from '@/lib/data/ad-pricing'
import { getAdSlotPlacement } from '@/lib/ads/placements'
import styles from './advertise.module.css'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'أعلن معانا',
  description: 'تعرف على أماكن الإعلان المتاحة وطريقة الحجز والمراجعة داخل EAH',
  ...buildPublicPageSocialMetadata(
    '/advertise',
    'أعلن معانا',
    'تعرف على أماكن الإعلان المتاحة وطريقة الحجز والمراجعة داخل EAH',
  ),
}

const SLOT_ICON: Record<string, typeof HomeIcon> = {
  home_banner: HomeIcon,
  home_feed: GiftIcon,
  category_banner: TargetIcon,
  trend_pin: TrendingUpIcon,
  home_footer: HomeIcon,
}

const BOOKING_STEPS = [
  {
    number: '01',
    title: 'اختار مكان الظهور',
    description: 'راجع موضع كل مساحة والسعر الأسبوعي المعتمد إن كان محددًا.',
  },
  {
    number: '02',
    title: 'أرسل طلبك',
    description:
      'من لوحة إدارة النشاط، اختر نشاطك وأضف عنوان الإعلان والصورة والرابط ومواعيد العرض.',
  },
  {
    number: '03',
    title: 'مراجعة الإدارة',
    description: 'نراجع المحتوى والموعد، ثم نتواصل لتأكيد تفاصيل الحجز وإثبات الدفع.',
  },
  {
    number: '04',
    title: 'التفعيل والمتابعة',
    description: 'بعد تأكيد استلام الدفع يدويًا، تتابع حالة الإعلان ومواعيده من لوحة إدارة النشاط.',
  },
]

export default async function AdvertisePage() {
  const [slotsResult, durationPrices] = await Promise.all([getAdSlots(), getActiveAdSlotPricing()])
  const slots = slotsResult.ok ? slotsResult.data : []

  return (
    <main className={styles.page}>
      <SecondaryHero
        activeKey="merchant"
        title="أعلن معانا"
        Icon={TrendingUpIcon}
        tone="orange"
        count={slotsResult.ok ? slots.length : undefined}
        countLabel="مساحة نشطة"
        showNav={false}
      />

      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>
            خلّي نشاطك أقرب للمستخدمين في منطقتك
            <span className={styles.accent}> مع EAH</span>
          </h1>
          <p className={styles.heroDesc}>
            اختر موضعًا إعلانيًا واضحًا داخل المنصة، وقدّم طلبك للمراجعة. الحجز حاليًا بموافقة الإدارة
            وتأكيد دفع يدوي قبل التفعيل.
          </p>
          <div className={styles.heroActions}>
            <Link href="/merchant/ads" className={styles.ctaBtn}>
              <span>ابدأ طلب إعلان</span>
              <ArrowLeftIcon size={16} />
            </Link>
            <span className={styles.heroHint}>الخدمة متاحة لصاحب النشاط المرتبط بنشاط على EAH</span>
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="ad-spaces-title">
        <div className={styles.sectionHeading}>
          <div>
            <h2 id="ad-spaces-title" className={styles.sectionTitle}>
              المساحات الإعلانية النشطة
            </h2>
            <p className={styles.sectionIntro}>
              نعرض المساحات المفعّلة في النظام فقط. الإتاحة الفعلية للموعد تُؤكَّد عند مراجعة طلب صاحب
              النشاط. لا نعرض أماكن مستقبلية أو أسعارًا غير معتمدة.
            </p>
          </div>
          <span className={styles.inventoryCount}>
            {slotsResult.ok ? `${slots.length} مساحة` : 'الإتاحة غير متاحة مؤقتًا'}
          </span>
        </div>

        {!slotsResult.ok ? (
          <div className={styles.inventoryError} role="alert">
            <h3>تعذر تحميل المساحات الإعلانية</h3>
            <p>
              لم نتمكن من قراءة الإتاحة الآن. هذا لا يعني أن المساحات غير متاحة؛ حدّث الصفحة أو تواصل
              مع فريق EAH للتأكد من الحالة.
            </p>
            <Link href="/contact" className={styles.cardCta}>
              تواصل معانا <ArrowLeftIcon size={14} />
            </Link>
          </div>
        ) : slots.length > 0 ? (
          <div className={styles.grid}>
            {slots.map((slot) => {
              const Icon = SLOT_ICON[slot.code] ?? HomeIcon
              const placement = getAdSlotPlacement(slot.code)
              const placementLabel = placement?.placement ?? slot.description ?? 'موضع داخل المنصة'
              const configuredRates = durationPrices.filter((rate) => rate.slot_id === slot.id)
              const weeklyPrice = slot.base_price_egp
              const visibleRates = [
                ...(weeklyPrice > 0 ? [{ days: 7, price: weeklyPrice }] : []),
                ...configuredRates
                  .filter((rate) => [14, 30, 90].includes(rate.duration_days) && rate.price_egp > 0)
                  .map((rate) => ({ days: rate.duration_days, price: rate.price_egp })),
              ].sort((a, b) => a.days - b.days)

              return (
                <article key={slot.id} className={styles.card}>
                  <div className={styles.cardHead}>
                    <span className={styles.cardIcon}>
                      <Icon size={25} />
                    </span>
                    <div className={styles.cardHeadText}>
                      <h3 className={styles.cardTitle}>{slot.name_ar}</h3>
                      <p className={styles.cardPlacement}>{placementLabel}</p>
                    </div>
                  </div>

                  <div className={styles.priceRow}>
                    {visibleRates.length > 0 ? (
                      <div className={styles.priceOptions}>
                        {visibleRates.map((rate) => (
                          <span key={rate.days} className={styles.priceOption}>
                            <strong>{rate.price.toLocaleString('ar-EG-u-nu-latn')} ج.م</strong>
                            <small>{rate.days} يوم</small>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className={styles.pricePending}>السعر يُؤكَّد مع الإدارة قبل الحجز</span>
                    )}
                  </div>

                  <div className={styles.metaRow}>
                    <span className={styles.meta}>
                      <CheckCircleIcon size={13} />
                      سعة قصوى {slot.max_concurrent}{' '}
                      {slot.max_concurrent === 1 ? 'إعلان' : 'إعلانات'} متزامنة
                    </span>
                  </div>

                  <Link href="/merchant/ads" className={styles.cardCta}>
                    <span>اطلب هذه المساحة</span>
                    <ArrowLeftIcon size={14} />
                  </Link>
                </article>
              )
            })}
          </div>
        ) : (
          <div className={styles.emptySlots}>
            <span className={styles.cardIcon}>
              <TargetIcon size={24} />
            </span>
            <h3>لا توجد مساحات متاحة للحجز الآن</h3>
            <p>تواصل مع فريق EAH للاستفسار عن الإعلانات ومواعيد إتاحة المساحات.</p>
            <Link href="/contact" className={styles.cardCta}>
              تواصل معانا <ArrowLeftIcon size={14} />
            </Link>
          </div>
        )}
      </section>

      <section className={styles.stepsSection} aria-labelledby="booking-steps-title">
        <div className={styles.sectionHeading}>
          <div>
            <h2 id="booking-steps-title" className={styles.sectionTitle}>
              رحلة الإعلان من الطلب للتفعيل
            </h2>
            <p className={styles.sectionIntro}>
              كل خطوة وحالتها واضحة، ولا يتم تشغيل الإعلان قبل اعتماد الإدارة.
            </p>
          </div>
        </div>
        <div className={styles.stepsGrid}>
          {BOOKING_STEPS.map((step) => (
            <article key={step.number} className={styles.stepCard}>
              <span className={styles.stepNumber}>{step.number}</span>
              <h3 className={styles.stepTitle}>{step.title}</h3>
              <p className={styles.stepText}>{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.noteSection}>
        <div className={styles.note}>
          <span className={styles.noteIcon}>
            <CrownGoldIcon size={22} />
          </span>
          <div className={styles.noteBody}>
            <h3 className={styles.noteTitle}>مهم تعرف قبل الحجز</h3>
            <ul className={styles.rulesList}>
              <li>لازم يكون عندك حساب صاحب النشاط ونشاط مرتبط بحسابك على المنصة.</li>
              <li>
                السعر الأسبوعي هو السعر الأساسي المعتمد؛ أي مدة أخرى لا تظهر إلا بعد اعتماد سعرها.
              </li>
              <li>تأكيد الدفع يتم يدويًا من الإدارة؛ لا يوجد دفع إلكتروني أو تجديد تلقائي حاليًا.</li>
              <li>لا نعرض عدد مشاهدات أو نقرات أو CTR؛ قياس أداء الإعلانات لم يُفعّل بعد.</li>
              <li>
                عنوان الإعلان مطلوب، أما الصورة والرابط ومواعيد العرض فيمكن إضافتها حسب احتياجك.
              </li>
            </ul>
            <p className={styles.noteText}>
              EAH دليل محلي منظم للأنشطة في <strong>شبين القناطر والمناطق المحيطة</strong>، ونعرض
              تفاصيل الحجز وشروطه قبل اتخاذ قرار التفعيل.
            </p>
            <p className={styles.noteText}>
              EAH بتتبنّى موقفًا داعمًا لفلسطين 🇵🇸. أي مساهمة مالية مرتبطة بالإعلانات هتُعلن بعد اعتماد
              نسبتها وآلية تحويلها ونشر تقرير يمكن التحقق منه.
              <Link href="/support-palestine"> تفاصيل موقفنا والتزام الشفافية</Link>.
            </p>
          </div>
        </div>
      </section>

      <section className={styles.ctaSection}>
        <Link href="/merchant/ads" className={styles.ctaBtn}>
          <span>افتح لوحة إعلانات النشاط</span>
          <ArrowLeftIcon size={16} />
        </Link>
        <Link href="/contact" className={styles.ctaSecondary}>
          عندك استفسار قبل الحجز؟ تواصل معانا
        </Link>
      </section>
    </main>
  )
}
