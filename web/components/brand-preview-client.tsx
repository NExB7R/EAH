'use client'

import Link from 'next/link'
import { useState } from 'react'
import type { ReactNode } from 'react'
import Logo from './logo'
import styles from './brand-preview-client.module.css'

function BrandIcon() {
  return (
    <div className={styles.appIcon} role="img" aria-label="أيقونة EAH — الفانوس">
      <span className={styles.iconAura} aria-hidden="true" />
      <Logo size="xs" variant="mark" href={null} />
      <span className={styles.iconShine} aria-hidden="true" />
    </div>
  )
}

function BrandMini() {
  return <Logo size="xs" variant="compact" href={null} />
}

function DesktopExperience() {
  return (
    <div className={styles.desktopExperience} dir="rtl">
      <div className={styles.browserBar}>
        <span className={styles.browserDots}>
          <i />
          <i />
          <i />
        </span>
        <span className={styles.browserAddress}>eah.app</span>
        <span className={styles.browserLock}>● آمن</span>
      </div>
      <div className={styles.desktopApp}>
        <header className={styles.desktopHeader}>
          <BrandMini />
          <nav className={styles.desktopNav} aria-label="قائمة تجريبية">
            <span className={styles.navActive}>الرئيسية</span>
            <span>التصنيفات</span>
            <span>العروض</span>
            <span>سجّل نشاطك</span>
          </nav>
          <span className={styles.locationPill}>⌖ شبين القناطر</span>
        </header>
        <div className={styles.desktopContent}>
          <div className={styles.desktopHero}>
            <div>
              <span className={styles.desktopKicker}>دليلك المحلي · EAH</span>
              <h3>
                اكتشف اللي حواليك،
                <br />
                <em>بسهولة.</em>
              </h3>
              <p>الأماكن والخدمات والأنشطة القريبة منك في مكان واحد.</p>
            </div>
            <div className={styles.desktopHeroMark}>
              <BrandIcon />
            </div>
          </div>
          <div className={styles.mockSearch}>
            <span>⌕</span>
            <span>بتدور على إيه في شبين القناطر؟</span>
            <b>ابحث</b>
          </div>
          <div className={styles.categoryStrip}>
            <div>
              <i>♨</i>
              <span>مطاعم</span>
            </div>
            <div>
              <i>✚</i>
              <span>صيدليات</span>
            </div>
            <div>
              <i>➜</i>
              <span>توصيل</span>
            </div>
            <div>
              <i>▦</i>
              <span>أنشطة أخرى</span>
            </div>
            <div>
              <i>✦</i>
              <span>كل الأنشطة</span>
            </div>
          </div>
          <div className={styles.listingHeading}>
            <strong>اكتشف الأقرب ليك</strong>
            <span>عرض الكل ←</span>
          </div>
          <div className={styles.listingRow}>
            <article className={styles.listingCard}>
              <div className={[styles.listingVisual, styles.visualFood].join(' ')}>
                <span>🍽</span>
                <small>مطاعم</small>
              </div>
              <strong>مطاعم قريبة منك</strong>
              <span>أماكن تستاهل التجربة</span>
            </article>
            <article className={styles.listingCard}>
              <div className={[styles.listingVisual, styles.visualCare].join(' ')}>
                <span>✚</span>
                <small>خدمات</small>
              </div>
              <strong>خدمات يومية</strong>
              <span>احتياجاتك في مكان واحد</span>
            </article>
            <article className={styles.listingCard}>
              <div className={[styles.listingVisual, styles.visualOffer].join(' ')}>
                <span>✦</span>
                <small>عروض</small>
              </div>
              <strong>عروض أصحاب الأنشطة</strong>
              <span>فرص قريبة منك</span>
            </article>
          </div>
        </div>
      </div>
    </div>
  )
}

function PhoneExperience() {
  return (
    <div className={styles.phoneExperience} dir="ltr" aria-label="معاينة تجربة EAH على الهاتف">
      <div className={styles.phoneFrame}>
        <div className={styles.phoneScreen} dir="rtl">
          <div className={styles.phoneStatus}>
            <span>9:41</span>
            <span>●●● ▰</span>
          </div>
          <div className={styles.phoneHeader}>
            <BrandMini />
            <span className={styles.phoneAvatar}>م</span>
          </div>
          <div className={styles.phoneWelcome}>
            <small>أهلاً بيك في EAH</small>
            <h3>
              اكتشف اللي حواليك
              <br />
              <em>بسهولة.</em>
            </h3>
            <span>⌖ شبين القناطر، القليوبية</span>
          </div>
          <div className={styles.phoneSearch}>
            <span>⌕</span>
            <span>بتدور على إيه؟</span>
            <b>☷</b>
          </div>
          <div className={styles.phoneSectionTitle}>
            <strong>تصفح الأقسام</strong>
            <span>الكل ←</span>
          </div>
          <div className={styles.phoneCategories}>
            <div>
              <i>♨</i>
              <span>مطاعم</span>
            </div>
            <div>
              <i>✚</i>
              <span>صيدليات</span>
            </div>
            <div>
              <i>➜</i>
              <span>توصيل</span>
            </div>
            <div>
              <i>▦</i>
              <span>أنشطة</span>
            </div>
          </div>
          <div className={styles.phoneOffer}>
            <div>
              <small>اكتشف الجديد</small>
              <strong>
                أماكن وعروض
                <br />
                قريبة منك
              </strong>
              <span>ابدأ اكتشافك ←</span>
            </div>
            <span className={styles.offerSpark}>✦</span>
          </div>
          <div className={styles.phoneSectionTitle}>
            <strong>مختار ليك</strong>
            <span>عرض الكل ←</span>
          </div>
          <div className={styles.phoneMiniCard}>
            <span className={styles.miniThumb}>✦</span>
            <span>
              <strong>أنشطة مميزة في منطقتك</strong>
              <small>أماكن وخدمات تستحق الزيارة</small>
            </span>
            <b>‹</b>
          </div>
          <nav className={styles.phoneBottom} aria-label="تنقل تجريبي">
            <span className={styles.bottomActive}>
              ⌂<small>الرئيسية</small>
            </span>
            <span>
              ⌕<small>اكتشف</small>
            </span>
            <span>
              ♡<small>المفضلة</small>
            </span>
            <span>
              ☻<small>حسابي</small>
            </span>
          </nav>
        </div>
      </div>
    </div>
  )
}

function SectionTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description: string
}) {
  return (
    <div className={styles.cardHeading}>
      <span className={styles.eyebrow}>{eyebrow}</span>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  )
}

function Swatch({
  className,
  name,
  value,
}: {
  className: string | undefined
  name: string
  value: string
}) {
  return (
    <div className={styles.swatch}>
      <span className={className} />
      <span>
        <strong>{name}</strong>
        <small>{value}</small>
      </span>
    </div>
  )
}

function PreviewTile({ children }: { children: ReactNode }) {
  return <div className={styles.identityCard}>{children}</div>
}

export default function BrandPreviewClient() {
  const [replayKey, setReplayKey] = useState(0)

  return (
    <main className={styles.page}>
      <header className={styles.top}>
        <div className={styles.previewTopbar}>
          <Link href="/" className={styles.backLink}>
            <span aria-hidden="true">←</span> العودة إلى EAH
          </Link>
          <span className={styles.previewPill}>هوية EAH · 2027</span>
        </div>
        <span className={styles.eyebrow}>EAH · BRAND EXPERIENCE</span>
        <h1>الفانوس أصبح علامة EAH</h1>
        <p>الشعار المرفوع كما هو، والفانوس المنفرد هو الأيقونة الرسمية في الواجهات.</p>
      </header>

      <section className={styles.stage} aria-labelledby="brand-stage-title">
        <div className={styles.stageAura} aria-hidden="true" />
        <div className={styles.stageContent}>
          <div className={styles.stageMeta}>
            <span>الشعار الكامل</span>
            <span className={styles.liveDot}>حركة دخول ولمعة واحدة</span>
          </div>
          <h2 id="brand-stage-title" className={styles.stageTitle}>
            EAH
          </h2>
          <div className={styles.logoArt} key={replayKey}>
            <Logo size="xl" className={styles.previewLogo} href={null} highPriority />
          </div>
          <button
            className={styles.lightButton}
            type="button"
            onClick={() => setReplayKey((current) => current + 1)}
          >
            <span className={styles.buttonLamp} aria-hidden="true">
              ✦
            </span>
            أعد تشغيل حركة الشعار
          </button>
          <p className={styles.hint}>
            الفانوس والدخان والحروف ثابتة في الرسم؛ الحركة مؤثرة على الظهور والضوء فقط.
          </p>
        </div>
      </section>

      <section className={styles.productPreview} aria-labelledby="experience-title">
        <div className={styles.experienceHeading}>
          <div>
            <span className={styles.eyebrow}>BRAND IN PRODUCT</span>
            <h2 id="experience-title">وده شكلها جوّه المنصة</h2>
            <p>نموذج بصري يوضح حجم الشعار الكامل والأيقونة في الكمبيوتر والموبايل.</p>
          </div>
          <span className={styles.previewDeviceTag}>DESKTOP + MOBILE</span>
        </div>
        <div className={styles.productShowcase}>
          <DesktopExperience />
          <PhoneExperience />
        </div>
        <p className={styles.experienceFootnote}>
          هذه معاينة تصميمية داخلية؛ بقية وظائف الصفحات لم تتغير.
        </p>
      </section>

      <section className={styles.identityGrid} aria-label="عناصر هوية EAH">
        <PreviewTile>
          <SectionTitle
            eyebrow="01 · OFFICIAL APP ICON"
            title="أيقونة الفانوس"
            description="الفانوس المنفرد من الصورة المعتمدة، دون دخان أو اسم أو سلوغان."
          />
          <div className={styles.iconShowcase}>
            <div className={styles.iconLarge}>
              <BrandIcon />
            </div>
            <div className={styles.iconSizes}>
              <div className={styles.iconMedium}>
                <BrandIcon />
              </div>
              <span>192 px</span>
              <div className={styles.iconSmall}>
                <BrandIcon />
              </div>
              <span>32 px</span>
            </div>
          </div>
          <div className={styles.iconCaption}>
            <span>512 × 512</span>
            <span>192 × 192</span>
            <span>32 × 32</span>
          </div>
        </PreviewTile>

        <PreviewTile>
          <SectionTitle
            eyebrow="02 · WORDMARK"
            title="الشعار الكامل"
            description="EAH متكوّنة من الدخان فوق الفانوس؛ دون كتابة إضافية."
          />
          <div className={styles.typeSpecimen} dir="rtl">
            <span className={styles.typeLabel}>Full mark</span>
            <div className={styles.wordmarkSample}>
              <Logo size="md" href={null} />
            </div>
            <span className={styles.typeDivider} />
            <span className={styles.typeLabel}>Compact header</span>
            <div className={styles.compactSample}>
              <BrandMini />
            </div>
          </div>
        </PreviewTile>

        <PreviewTile>
          <SectionTitle
            eyebrow="03 · BRAND PALETTE"
            title="ألوان العلامة"
            description="الذهبي والبنفسجي الموجودان في هوية المنصة."
          />
          <div className={styles.palette}>
            <Swatch className={styles.swatchGold} name="Warm Gold" value="#E8C79A" />
            <Swatch className={styles.swatchPurple} name="EAH Purple" value="#9D4EDD" />
            <Swatch className={styles.swatchNeon} name="Soft Violet" value="#C77DFF" />
            <Swatch className={styles.swatchSurface} name="Deep Surface" value="#07020D" />
          </div>
        </PreviewTile>
      </section>

      <section className={styles.behaviorSection} aria-label="سلوك الحركة">
        <div className={styles.behaviorItem}>
          <span className={styles.behaviorIcon}>↗</span>
          <div>
            <strong>دخول واحد</strong>
            <p>يظهر الشعار من أسفل لأعلى، كأن الدخان يصعد.</p>
          </div>
        </div>
        <div className={styles.behaviorItem}>
          <span className={styles.behaviorIcon}>✦</span>
          <div>
            <strong>لمعة عابرة</strong>
            <p>تمر مرة واحدة على الشعار من دون تغيير شكله.</p>
          </div>
        </div>
        <div className={styles.behaviorItem}>
          <span className={styles.behaviorIcon}>◌</span>
          <div>
            <strong>حركة مخففة</strong>
            <p>تتوقف الحركة عند تفعيل تقليل الحركة في الجهاز.</p>
          </div>
        </div>
      </section>

      <footer className={styles.footerNote}>
        <span>CSS motion · لا مكتبات إضافية · أصول شفافة</span>
        <span>لا سلوغان مضاف إلى الشعار.</span>
      </footer>
    </main>
  )
}
