import type { Metadata } from 'next'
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
  description: 'احجز مساحة إعلانية محلية داخل EAH في شبين القناطر حسب الأماكن والأسعار المعتمدة',
}

const SLOT_ICON: Record<string, typeof HomeIcon> = {
  home_banner: HomeIcon,
  home_feed: GiftIcon,
  category_banner: TargetIcon,
  trend_pin: TrendingUpIcon,
  home_footer: HomeIcon,
}

const SLOT_PLACEMENT: Record<string, string> = {
  home_banner: 'أسفل قسم الترند مباشرة — الرئيسية',
  home_feed: 'مساحة إعلانية وسط أقسام الرئيسية',
  category_banner: 'أول نتائج الاستكشاف (حسب التصنيف)',
  trend_pin: 'مكان ثابت في صفحة الترند',
}

export default async function AdvertisePage() {
  const [slots, durationPrices] = await Promise.all([
    getAdSlots(),
    getActiveAdSlotPricing(),
  ])

  return (
    <main className={styles.page}>
      <SecondaryHero
        activeKey="merchant"
        title="أعلن معانا"
        Icon={TrendingUpIcon}
        tone="orange"
        count={slots.length + (slots.some((slot) => slot.code === 'home_footer') ? 0 : 1)}
        countLabel="مكان"
        showNav={false}
      />

      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>
            مساحات إعلانية داخل
            <span className={styles.accent}> دليل EAH المحلي</span>
          </h1>
          <p className={styles.heroDesc}>
            احجز مكان ظهور محدد في الرئيسية أو التصنيفات أو الترند. الطلب يمر بمراجعة الإدارة،
            والسعر يوضح فقط عندما يكون معتمدًا. لا نضمن عدد مشاهدات أو نقرات قبل تشغيل قياس
            إعلاني موثوق.
          </p>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.grid}>
          {slots.map((slot) => {
            const Icon = SLOT_ICON[slot.code] ?? HomeIcon
            const placement = getAdSlotPlacement(slot.code)
            const placementLabel = placement?.placement ?? SLOT_PLACEMENT[slot.code] ?? slot.description ?? ''
            const configuredRates = durationPrices.filter((rate) => rate.slot_id === slot.id)
            // The ad_slots base price is the canonical 7-day rate.
            const weeklyPrice = slot.base_price_egp
            const visibleRates = [
              ...(weeklyPrice > 0 ? [{ days: 7, price: weeklyPrice }] : []),
              ...configuredRates
                .filter((rate) => [14, 30, 90].includes(rate.duration_days) && rate.price_egp > 0)
                .map((rate) => ({ days: rate.duration_days, price: rate.price_egp })),
            ].sort((a, b) => a.days - b.days)

            return (
              <div key={slot.id} className={styles.card}>
                <div className={styles.cardHead}>
                  <span className={styles.cardIcon}>
                    <Icon size={26} />
                  </span>
                  <div className={styles.cardHeadText}>
                    <h3 className={styles.cardTitle}>{slot.name_ar}</h3>
                    <p className={styles.cardCode}>
                      <span>رمز المساحة</span>
                      <code>{slot.code}</code>
                      {placement && <code>{placement.displayCode}</code>}
                    </p>
                    <p className={styles.cardPlacement}>{placementLabel}</p>
                  </div>
                </div>

                <div className={styles.priceRow}>
                  {visibleRates.length > 0 ? (
                    <div className={styles.priceOptions}>
                      {visibleRates.map((rate) => (
                        <span key={rate.days} className={styles.priceOption}>
                          <strong>{rate.price.toLocaleString('ar-EG')} ج.م</strong>
                          <small>{rate.days} يوم</small>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className={styles.pricePending}>السعر يحدد بعد مراجعة السوق</span>
                  )}
                </div>

                <div className={styles.metaRow}>
                  <span className={styles.meta}>
                    <CheckCircleIcon size={13} />
                    سعة حتى {slot.max_concurrent}{' '}
                    {slot.max_concurrent === 1 ? 'إعلان متزامن' : 'إعلانات متزامنة'}
                  </span>
                </div>

                <Link href="/contact" className={styles.cardCta}>
                  <span>احجز مكانك</span>
                  <ArrowLeftIcon size={14} />
                </Link>
              </div>
            )
          })}
          {!slots.some((slot) => slot.code === 'home_footer') && (
            <div className={`${styles.card} ${styles.cardPending}`} data-ad-slot="home_footer">
              <div className={styles.cardHead}>
                <span className={styles.cardIcon}>
                  <HomeIcon size={26} />
                </span>
                <div className={styles.cardHeadText}>
                  <h3 className={styles.cardTitle}>مساحة قبل الفوتر</h3>
                  <p className={styles.cardCode}>
                    <span>رمز المساحة</span>
                    <code>home_footer</code>
                    <code>EAH-HOME-03</code>
                  </p>
                  <p className={styles.cardPlacement}>قبل فوتر الصفحة الرئيسية</p>
                </div>
              </div>
              <p className={styles.pricePending}>
                المساحة محجوزة في التصميم وتنتظر التفعيل في مخزون الإعلانات
              </p>
              <span className={styles.pendingStatus}>غير متاحة للحجز حاليًا</span>
            </div>
          )}
        </div>
      </section>

      <section className={styles.noteSection}>
        <div className={styles.note}>
          <span className={styles.noteIcon}>
            <CrownGoldIcon size={22} />
          </span>
          <div className={styles.noteBody}>
            <h3 className={styles.noteTitle}>ليه الإعلان معانا؟</h3>
            <p className={styles.noteText}>
              EAH دليل محلي منظم للأنشطة في <strong>شبين القناطر والمناطق المحيطة</strong>.
              الحجز يمنحك مساحة ظهور محددة داخل المنصة؛ أما نتائج المشاهدة والتفاعل فتُعرض فقط
              بعد تفعيل قياس موثوق.
            </p>
            <p className={styles.noteText}>
              EAH بتتبنّى موقفًا داعمًا لفلسطين 🇵🇸. أي مساهمة مالية مرتبطة بالإعلانات هتُعلن
              بعد اعتماد نسبتها وآلية تحويلها ونشر تقرير يمكن التحقق منه.
              <Link href="/support-palestine"> تفاصيل موقفنا والتزام الشفافية</Link>.
            </p>
          </div>
        </div>
      </section>

      <section className={styles.ctaSection}>
        <Link href="/contact" className={styles.ctaBtn}>
          <span>كلمنا للحجز الفوري</span>
          <ArrowLeftIcon size={16} />
        </Link>
        <Link href="/pricing" className={styles.ctaSecondary}>
          <span>أو شوف الباقات ←</span>
        </Link>
      </section>
    </main>
  )
}
