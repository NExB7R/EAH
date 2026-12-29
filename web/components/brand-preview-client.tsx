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
      <span className={styles.letters} aria-hidden="true">
        <span>E</span>
        <span>A</span>
        <span>H</span>
      </span>
      <span className={styles.wordmarkSlogan} dir="rtl">{slogan}</span>
      <span className={styles.lightSpark} aria-hidden="true" />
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
    if (!('IntersectionObserver' in window)) {
      setRevealed(true)
      return
    }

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
        <Link href="/" className={styles.backLink}>
          العودة إلى EAH <span aria-hidden="true">←</span>
        </Link>
        <span className={styles.eyebrow}>EAH · BRAND LAB · 2027</span>
        <h1>هوية تضيء الاكتشاف</h1>
        <p>شعار متوازن، مصباح مميز، وأيقونة واضحة — بنفس روح المنصة.</p>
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
            <span className={styles.liveDot}>معاينة حية</span>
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
            {isLit ? 'إطفاء تأثير المصباح' : 'جرّب إضاءة المصباح'}
          </button>

          <p className={styles.hint}>
            الكمبيوتر: مرّر المؤشر فوق الشعار · الهاتف: اضغط الشعار نفسه
          </p>
        </div>
      </section>

      <section className={styles.identityGrid} aria-label="عناصر الهوية">
        <article className={styles.identityCard}>
          <div className={styles.cardHeading}>
            <span className={styles.eyebrow}>01 · APP ICON</span>
            <h2>أيقونة مستقلة</h2>
            <p>المصباح وحده، بتفاصيل قليلة تُقرأ بوضوح في المقاسات الصغيرة.</p>
          </div>
          <div className={styles.iconShowcase}>
            <div className={styles.iconLarge}><BrandIcon /></div>
            <div className={styles.iconSizes}>
              <div className={styles.iconMedium}><BrandIcon /></div>
              <span>64 px</span>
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
            <p>نفس عائلة الخطوط الموجودة في EAH؛ بلا تحميل خطوط إضافية.</p>
          </div>
          <div className={styles.typeSpecimen} dir="rtl">
            <span className={styles.typeLabel}>العناوين · Tajawal 900</span>
            <strong className={styles.arabicDisplay}>اللي نفسك فيه؟</strong>
            <span className={styles.typeDivider} />
            <span className={styles.typeLabel}>النصوص · Cairo 700</span>
            <span className={styles.arabicBody}>اكتشف الأقرب ليك، ووصل للي بتدور عليه.</span>
            <span className={styles.typeDivider} />
            <span className={styles.typeLabel}>Wordmark · Tajawal 900</span>
            <strong className={styles.latinDisplay} dir="ltr">EAH</strong>
          </div>
        </article>

        <article className={styles.identityCard}>
          <div className={styles.cardHeading}>
            <span className={styles.eyebrow}>03 · BRAND PALETTE</span>
            <h2>ألوان العلامة</h2>
            <p>ذهبي دافئ مع بنفسجي المنصة، من غير توهج زائد أو لمعان مشتت.</p>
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
        <span>SVG + CSS · بدون مكتبات حركة إضافية · مناسب للشاشات الصغيرة</span>
        <span>معاينة مستقلة؛ الشعار الرسمي لم يتغير.</span>
      </footer>
    </main>
  )
}
