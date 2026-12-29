'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { AppTexts } from '@/lib/app-texts'
import styles from './brand-preview-client.module.css'

function LampArtwork() {
  return (
    <svg className={styles.lamp} viewBox="0 0 230 170" aria-hidden="true" focusable="false">
      <path className={styles.lampSmoke} d="M190 56C180 42 190 30 207 21C198 34 208 40 201 51" />
      <path className={styles.lampFlame} d="M190 58C181 47 189 37 198 32C195 43 204 48 190 58Z" />
      <path className={styles.lampSpout} d="M151 83C172 65 190 51 210 55C205 71 192 86 169 96L153 101" />
      <path className={styles.lampHandle} d="M63 88C48 72 28 70 20 85C10 105 28 124 52 116C61 113 68 106 73 99" />
      <path className={styles.lampBody} d="M51 86C71 94 87 105 116 105C143 105 160 94 176 82C170 116 146 138 114 140C82 140 59 119 51 86Z" />
      <path className={styles.lampRim} d="M51 86C81 101 145 105 176 82" />
      <path className={styles.lampLid} d="M91 82C91 71 101 64 114 64C127 64 137 71 137 83C122 88 105 88 91 82Z" />
      <path className={styles.lampHighlight} d="M70 102C84 119 100 126 116 126" />
      <path className={styles.lampFoot} d="M98 140L91 151H138L130 140M83 155H146" />
      <circle className={styles.lampGem} cx="114" cy="58" r="4.5" />
    </svg>
  )
}

function BrandIcon() {
  return (
    <div className={styles.appIcon} role="img" aria-label="أيقونة EAH — المصباح">
      <span className={styles.iconAura} aria-hidden="true" />
      <LampArtwork />
      <span className={styles.iconShine} aria-hidden="true" />
    </div>
  )
}

function BrandMini() {
  return (
    <span className={styles.miniBrand} dir="ltr" aria-label="EAH">
      <span className={styles.miniLamp}><LampArtwork /></span>
      <strong>EAH</strong>
    </span>
  )
}

function BrandMark({ slogan }: { slogan: string }) {
  return (
    <div className={styles.logoArt} role="img" aria-label="EAH — شعار مسار الضوء" dir="ltr">
      <svg className={styles.lightTrack} viewBox="0 0 760 240" aria-hidden="true">
        <path className={styles.trackBase} d="M204 113C246 35 282 31 322 91C360 148 392 158 441 99C495 33 561 52 738 83" />
        <path className={styles.trackGlint} d="M204 113C246 35 282 31 322 91C360 148 392 158 441 99C495 33 561 52 738 83" />
      </svg>
      <span className={styles.lampWrap}>
        <LampArtwork />
      </span>
      <svg className={styles.letters} viewBox="0 0 470 180" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="eah-word-gradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f0dcff" />
            <stop offset="38%" stopColor="#c77dff" />
            <stop offset="100%" stopColor="#7135a0" />
          </linearGradient>
        </defs>
        <g fill="url(#eah-word-gradient)" stroke="#e8c79a" strokeWidth="2.2" strokeLinejoin="round">
          <path d="M24 22H128V48H55V76H116V101H55V132H132V158H24Z" />
          <path d="M151 158L210 22H243L303 158H272L258 121H194L180 158Z M203 96H249L226 48Z" fillRule="evenodd" />
          <path d="M329 22H357V76H417V22H445V158H417V103H357V158H329Z" />
        </g>
      </svg>
      <span className={styles.wordmarkSlogan} dir="rtl">{slogan}</span>
      <span className={styles.lightSpark} aria-hidden="true" />
    </div>
  )
}

function DesktopExperience() {
  return (
    <div className={styles.desktopExperience} dir="rtl">
      <div className={styles.browserBar}>
        <span className={styles.browserDots}><i /><i /><i /></span>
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
            <span>أضف نشاطك</span>
          </nav>
          <span className={styles.locationPill}>⌖ شبين القناطر</span>
        </header>
        <div className={styles.desktopContent}>
          <div className={styles.desktopHero}>
            <div>
              <span className={styles.desktopKicker}>دليلك المحلي · EAH</span>
              <h3>كل اللي محتاجه،<br /><em>حواليك.</em></h3>
              <p>اكتشف الأماكن والخدمات والعروض القريبة منك بسهولة.</p>
            </div>
            <div className={styles.desktopHeroMark}><BrandIcon /></div>
          </div>
          <div className={styles.mockSearch}>
            <span>⌕</span>
            <span>بتدور على إيه في شبين القناطر؟</span>
            <b>ابحث</b>
          </div>
          <div className={styles.categoryStrip}>
            <div><i>♨</i><span>مطاعم</span></div>
            <div><i>✚</i><span>صيدليات</span></div>
            <div><i>➜</i><span>توصيل</span></div>
            <div><i>▦</i><span>أنشطة أخرى</span></div>
            <div><i>✦</i><span>كل الأنشطة</span></div>
          </div>
          <div className={styles.listingHeading}>
            <strong>اكتشف الأقرب ليك</strong>
            <span>عرض الكل ←</span>
          </div>
          <div className={styles.listingRow}>
            <article className={styles.listingCard}>
              <div className={[styles.listingVisual, styles.visualFood].join(' ')}><span>🍽</span><small>مطاعم</small></div>
              <strong>مطاعم قريبة منك</strong><span>أماكن تستاهل التجربة</span>
            </article>
            <article className={styles.listingCard}>
              <div className={[styles.listingVisual, styles.visualCare].join(' ')}><span>✚</span><small>خدمات</small></div>
              <strong>خدمات يومية</strong><span>احتياجاتك في مكان واحد</span>
            </article>
            <article className={styles.listingCard}>
              <div className={[styles.listingVisual, styles.visualOffer].join(' ')}><span>✦</span><small>عروض</small></div>
              <strong>عروض أصحاب الأنشطة</strong><span>فرص قريبة منك</span>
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
          <div className={styles.phoneStatus}><span>9:41</span><span>●●●  ▰</span></div>
          <div className={styles.phoneHeader}>
            <BrandMini />
            <span className={styles.phoneAvatar}>م</span>
          </div>
          <div className={styles.phoneWelcome}>
            <small>أهلاً بيك في EAH</small>
            <h3>اللي نفسك فيه؟<br /><em>هتلاقيه حواليك.</em></h3>
            <span>⌖ شبين القناطر، القليوبية</span>
          </div>
          <div className={styles.phoneSearch}><span>⌕</span><span>بتدور على إيه؟</span><b>☷</b></div>
          <div className={styles.phoneSectionTitle}><strong>تصفح الأقسام</strong><span>الكل ←</span></div>
          <div className={styles.phoneCategories}>
            <div><i>♨</i><span>مطاعم</span></div>
            <div><i>✚</i><span>صيدليات</span></div>
            <div><i>➜</i><span>توصيل</span></div>
            <div><i>▦</i><span>أنشطة</span></div>
          </div>
          <div className={styles.phoneOffer}>
            <div><small>اكتشف الجديد</small><strong>أماكن وعروض<br />قريبة منك</strong><span>ابدأ اكتشافك ←</span></div>
            <span className={styles.offerSpark}>✦</span>
          </div>
          <div className={styles.phoneSectionTitle}><strong>مختار ليك</strong><span>عرض الكل ←</span></div>
          <div className={styles.phoneMiniCard}><span className={styles.miniThumb}>✦</span><span><strong>أنشطة مميزة في منطقتك</strong><small>أماكن وخدمات تستحق الزيارة</small></span><b>‹</b></div>
          <nav className={styles.phoneBottom} aria-label="تنقل تجريبي">
            <span className={styles.bottomActive}>⌂<small>الرئيسية</small></span>
            <span>⌕<small>اكتشف</small></span>
            <span>♡<small>المفضلة</small></span>
            <span>☻<small>حسابي</small></span>
          </nav>
        </div>
      </div>
    </div>
  )
}

export default function BrandPreviewClient({ texts }: { texts: AppTexts }) {
  const [isLit, setIsLit] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const stageRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const node = stageRef.current
    if (!node) return
    if (!('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true)
          observer.disconnect()
        }
      },
      { threshold: 0.16, rootMargin: '0px 0px -8% 0px' },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const slogan = texts.hero_slogan?.trim() || 'اللي نفسك فيه؟'
  const hookLineOne = texts.hero_hook_line_1?.trim() || 'شبيك لبيك'
  const hookLineTwo = texts.hero_hook_line_2?.trim() || 'كل حاجة حواليك'

  return (
    <main className={styles.page}>
      <header className={styles.top}>
        <div className={styles.previewTopbar}>
          <Link href="/" className={styles.backLink}>
            <span aria-hidden="true">←</span> العودة إلى EAH
          </Link>
          <span className={styles.previewPill}>تصور الهوية · 2027</span>
        </div>
        <span className={styles.eyebrow}>EAH · BRAND EXPERIENCE</span>
        <h1>من العلامة إلى تجربة EAH</h1>
        <p>شوف الهوية وهي جزء من المنصة — على شاشة الكمبيوتر والموبايل.</p>
      </header>

      <section
        ref={stageRef}
        className={[styles.stage, revealed ? styles.revealed : ''].join(' ')}
        data-active={isLit}
        aria-labelledby="brand-stage-title"
      >
        <div className={styles.stageAura} aria-hidden="true" />
        <div className={styles.stageContent}>
          <div className={styles.stageMeta}>
            <span>الاتجاه 03 · مسار الضوء</span>
            <span className={styles.liveDot}>تفاعل مباشر</span>
          </div>

          <h2 id="brand-stage-title" className={styles.stageTitle}>العلامة الأساسية</h2>

          <button
            className={styles.logoTrigger}
            type="button"
            aria-label={isLit ? 'إطفاء إضاءة شعار EAH' : 'إضاءة شعار EAH'}
            aria-pressed={isLit}
            onClick={() => setIsLit((current) => !current)}
          >
            <BrandMark slogan={slogan} />
          </button>

          <div className={styles.hook} dir="rtl">
            <span>{hookLineOne}</span>
            <span className={styles.hookDivider} aria-hidden="true" />
            <span className={styles.hookSecond}>{hookLineTwo}</span>
          </div>

          <button
            className={styles.lightButton}
            type="button"
            aria-pressed={isLit}
            onClick={() => setIsLit((current) => !current)}
          >
            <span className={styles.buttonLamp} aria-hidden="true">✦</span>
            {isLit ? 'إطفاء تأثير المصباح' : 'شغّل مسار الضوء'}
          </button>

          <p className={styles.hint}>
            جرّب الضغط على الشعار أو الزر — وعلى الكمبيوتر مرّر المؤشر فوق العلامة.
          </p>
        </div>
      </section>

      <section className={styles.productPreview} aria-labelledby="experience-title">
        <div className={styles.experienceHeading}>
          <div>
            <span className={styles.eyebrow}>BRAND IN PRODUCT</span>
            <h2 id="experience-title">وده شكلها وهي جوّه المنصة</h2>
            <p>نموذج بصري يوضح حضور العلامة في التصفح والبحث واكتشاف الأنشطة.</p>
          </div>
          <span className={styles.previewDeviceTag}>DESKTOP + MOBILE</span>
        </div>
        <div className={styles.productShowcase}>
          <DesktopExperience />
          <PhoneExperience />
        </div>
        <p className={styles.experienceFootnote}>الشاشات المعروضة نموذج للهوية داخل تجربة EAH، وليست تغييرًا على الموقع المنشور.</p>
      </section>

      <section className={styles.identityGrid} aria-label="عناصر الهوية">
        <article className={styles.identityCard}>
          <div className={styles.cardHeading}>
            <span className={styles.eyebrow}>01 · APP ICON</span>
            <h2>أيقونة مستقلة</h2>
            <p>المصباح وحده، بتفاصيل أقل حتى يظل واضحًا على شاشة الهاتف.</p>
          </div>
          <div className={styles.iconShowcase}>
            <div className={styles.iconLarge}><BrandIcon /></div>
            <div className={styles.iconSizes}>
              <div className={styles.iconMedium}><BrandIcon /></div>
              <span>192 px</span>
              <div className={styles.iconSmall}><BrandIcon /></div>
              <span>32 px</span>
            </div>
          </div>
          <div className={styles.iconCaption}>
            <span>512 × 512</span>
            <span>192 × 192</span>
            <span>32 × 32</span>
          </div>
        </article>

        <article className={styles.identityCard}>
          <div className={styles.cardHeading}>
            <span className={styles.eyebrow}>02 · TYPOGRAPHY</span>
            <h2>نظام الكتابة</h2>
            <p>نفس عائلة الخطوط المستخدمة في EAH، بلا تحميل خطوط إضافية.</p>
          </div>
          <div className={styles.typeSpecimen} dir="rtl">
            <span className={styles.typeLabel}>العناوين · Tajawal 900</span>
            <strong className={styles.arabicDisplay}>اللي نفسك فيه؟</strong>
            <span className={styles.typeDivider} />
            <span className={styles.typeLabel}>النصوص · Cairo 700</span>
            <span className={styles.arabicBody}>اكتشف الأقرب ليك، ووصل للي بتدور عليه.</span>
            <span className={styles.typeDivider} />
            <span className={styles.typeLabel}>Wordmark · رسم مخصص</span>
            <strong className={styles.latinDisplay} dir="ltr">EAH</strong>
          </div>
        </article>

        <article className={styles.identityCard}>
          <div className={styles.cardHeading}>
            <span className={styles.eyebrow}>03 · BRAND PALETTE</span>
            <h2>ألوان العلامة</h2>
            <p>ذهبي دافئ مع بنفسجي المنصة، بتوهج هادئ لا يشتت القراءة.</p>
          </div>
          <div className={styles.palette}>
            <div className={styles.swatch}>
              <span className={styles.swatchGold} />
              <span><strong>Warm Gold</strong><small>#E8C79A</small></span>
            </div>
            <div className={styles.swatch}>
              <span className={styles.swatchPurple} />
              <span><strong>EAH Purple</strong><small>#9D4EDD</small></span>
            </div>
            <div className={styles.swatch}>
              <span className={styles.swatchNeon} />
              <span><strong>Soft Violet</strong><small>#C77DFF</small></span>
            </div>
            <div className={styles.swatch}>
              <span className={styles.swatchSurface} />
              <span><strong>Deep Surface</strong><small>#130822</small></span>
            </div>
          </div>
        </article>
      </section>

      <section className={styles.behaviorSection} aria-label="سلوك الحركة">
        <div className={styles.behaviorItem}>
          <span className={styles.behaviorIcon}>↗</span>
          <div>
            <strong>Hover</strong>
            <p>مسار ضوء قصير يمر عبر الرمز والحروف.</p>
          </div>
        </div>
        <div className={styles.behaviorItem}>
          <span className={styles.behaviorIcon}>◉</span>
          <div>
            <strong>Touch</strong>
            <p>ضغط مباشر على العلامة، دون الاعتماد على Hover.</p>
          </div>
        </div>
        <div className={styles.behaviorItem}>
          <span className={styles.behaviorIcon}>↓</span>
          <div>
            <strong>Scroll</strong>
            <p>ظهور هادئ مرة واحدة عند دخول مساحة الهوية.</p>
          </div>
        </div>
      </section>

      <footer className={styles.footerNote}>
        <span>SVG + CSS · حركة خفيفة · لا مكتبات إضافية</span>
        <span>نسخة مراجعة مستقلة — الشعار الرسمي وملفات الإنتاج لم تتغير.</span>
      </footer>
    </main>
  )
}
