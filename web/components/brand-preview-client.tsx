'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { AppTexts } from '@/lib/app-texts'
import styles from './brand-preview-client.module.css'

type Concept = 'integrated' | 'orbit' | 'trail'

const concepts: Array<{
  id: Concept
  number: string
  title: string
  description: string
}> = [
  {
    id: 'integrated',
    number: '01',
    title: 'المصباح داخل الحرف',
    description: 'المصباح يحتل قلب حرف A؛ رمز واحد يجمع الاسم والفكرة والاكتشاف.',
  },
  {
    id: 'orbit',
    number: '02',
    title: 'ختم الاكتشاف',
    description: 'مصباح مستقل فوق الحروف؛ مناسب للأيقونة والتطبيق والختم المختصر.',
  },
  {
    id: 'trail',
    number: '03',
    title: 'مسار الضوء',
    description: 'خط ضوئي يربط الرمز بالحروف ويمنح الهوية حركة مميزة.',
  },
]

function LampArtwork() {
  return (
    <svg className={styles.lamp} viewBox="0 0 180 142" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="eah-lamp-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fff0c9" />
          <stop offset="46%" stopColor="#e8c79a" />
          <stop offset="100%" stopColor="#b77d43" />
        </linearGradient>
        <linearGradient id="eah-lamp-purple" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#d9a7ff" />
          <stop offset="100%" stopColor="#8f43c9" />
        </linearGradient>
      </defs>
      <path className={styles.ray} d="M90 3V15M51 18L59 28M129 18L121 28M28 49L42 54M152 49L138 54" />
      <path className={styles.flame} d="M90 12C75 29 76 40 90 47C104 40 105 29 90 12Z" />
      <path className={styles.flameCore} d="M90 25C84 33 85 38 90 41C95 38 96 33 90 25Z" />
      <path className={styles.nozzle} d="M118 83C133 68 145 60 160 62C153 72 147 78 137 84C131 88 125 88 118 83Z" />
      <path className={styles.handle} d="M49 84C30 91 21 81 24 68C27 56 40 53 51 61C58 66 60 74 57 81" />
      <path className={styles.bowl} d="M35 78C49 84 59 91 72 96C84 101 102 100 114 94C124 89 132 82 143 76C137 95 118 112 90 114C62 114 43 98 35 78Z" />
      <path className={styles.rim} d="M37 79C53 85 68 88 90 88C111 88 127 84 141 77" />
      <path className={styles.base} d="M90 113V124M69 127C81 132 99 132 111 127" />
      <circle className={styles.spark} cx="90" cy="56" r="3.4" />
    </svg>
  )
}

function BrandMark({ concept, active = false }: { concept: Concept; active?: boolean }) {
  const conceptClass = {
    integrated: styles.integrated,
    orbit: styles.orbit,
    trail: styles.trail,
  }[concept]

  return (
    <div
      className={[styles.logoArt, conceptClass, active ? styles.markActive : ''].join(' ')}
      role="img"
      aria-label="EAH — شعار المصباح"
      dir="ltr"
    >
      <svg className={styles.lightTrack} viewBox="0 0 680 220" aria-hidden="true">
        <path d="M18 166C108 166 133 47 239 47C304 47 319 174 391 174C479 174 526 65 662 65" />
      </svg>
      <div className={styles.letters} aria-hidden="true">
        <span>E</span>
        <span>A</span>
        <span>H</span>
      </div>
      <div className={styles.lampWrap}>
        <LampArtwork />
      </div>
      <span className={styles.lightSpark} aria-hidden="true" />
    </div>
  )
}

export default function BrandPreviewClient({ texts }: { texts: AppTexts }) {
  const [concept, setConcept] = useState<Concept>('integrated')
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

  const slogan = texts.hero_slogan?.trim() || 'اللي نفسك فيه ؟'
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
        <p>معاينة تفاعلية للشعار والمصباح والهوك والسلوغان — داخل كود المنصة.</p>
      </header>

      <section
        ref={stageRef}
        className={[styles.stage, revealed ? styles.revealed : ''].join(' ')}
        data-active={isLit}
        data-concept={concept}
        aria-labelledby="brand-stage-title"
      >
        <div className={styles.stageAura} aria-hidden="true" />
        <div className={styles.stageContent}>
          <div className={styles.stageMeta}>
            <span>الاتجاه المختار</span>
            <span className={styles.liveDot}>معاينة حية</span>
          </div>

          <h2 id="brand-stage-title" className={styles.stageTitle}>
            {concepts.find((item) => item.id === concept)?.title}
          </h2>

          <BrandMark concept={concept} active={isLit} />

          <p className={styles.slogan}>{slogan}</p>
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
            {isLit ? 'إطفاء تأثير المصباح' : 'اضغط لتجربة إضاءة المصباح'}
          </button>

          <p className={styles.hint}>
            الكمبيوتر: مرّر المؤشر فوق الشعار · الهاتف: اضغط زر الإضاءة
          </p>
        </div>
      </section>

      <section className={styles.conceptSection} aria-labelledby="concepts-title">
        <div className={styles.sectionHeading}>
          <span className={styles.eyebrow}>ثلاثة اتجاهات قابلة للتطوير</span>
          <h2 id="concepts-title">اختار الشخصية الأقرب لـ EAH</h2>
        </div>
        <div className={styles.conceptGrid}>
          {concepts.map((item) => (
            <button
              className={[styles.conceptCard, concept === item.id ? styles.conceptSelected : ''].join(' ')}
              type="button"
              key={item.id}
              aria-pressed={concept === item.id}
              onClick={() => {
                setConcept(item.id)
                setIsLit(false)
              }}
            >
              <span className={styles.conceptNumber}>{item.number}</span>
              <span className={styles.miniMark}>
                <BrandMark concept={item.id} />
              </span>
              <span className={styles.conceptTitle}>{item.title}</span>
              <span className={styles.conceptDescription}>{item.description}</span>
              <span className={styles.selectLabel}>
                {concept === item.id ? 'الاتجاه المعروض' : 'اعرض هذا الاتجاه'}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className={styles.behaviorSection} aria-label="سلوك الحركة">
        <div className={styles.behaviorItem}>
          <span className={styles.behaviorIcon}>↗</span>
          <div>
            <strong>Hover</strong>
            <p>مرور ضوء قصير على المصباح ومسار الحروف.</p>
          </div>
        </div>
        <div className={styles.behaviorItem}>
          <span className={styles.behaviorIcon}>◉</span>
          <div>
            <strong>Touch</strong>
            <p>استجابة مباشرة بالضغط، من غير الاعتماد على Hover.</p>
          </div>
        </div>
        <div className={styles.behaviorItem}>
          <span className={styles.behaviorIcon}>↓</span>
          <div>
            <strong>Scroll</strong>
            <p>دخول واحد هادئ عند ظهور مساحة الهوية على الشاشة.</p>
          </div>
        </div>
      </section>

      <footer className={styles.footerNote}>
        <span>خفيف على الهاتف · بدون مكتبات حركة إضافية · يحترم تقليل الحركة</span>
        <span>هذه معاينة مستقلة؛ الشعار الحالي لم يتغير.</span>
      </footer>
    </main>
  )
}
