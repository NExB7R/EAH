'use client'

import { useEffect, useState } from 'react'
import {
  ArrowLeftIcon,
  MapPinIcon,
  SearchIcon,
  SparklesIcon,
  StoreIcon,
  TagIcon,
} from '@/components/icons'
import styles from './home-hero-messages.module.css'

const ROTATION_INTERVAL = 5600

const SCENES = [
  {
    id: 'discover',
    label: 'اكتشاف',
    headline: 'بتدور على حاجة؟',
    accent: 'نوّرنا على طلبك!',
    description: 'اكتشف الأنشطة والخدمات اللي حواليك وابدأ من مكان واحد.',
    Icon: SearchIcon,
  },
  {
    id: 'categories',
    label: 'اختياراتك',
    headline: 'مطاعم وصيدليات وخدمات...',
    accent: 'اختار اللي يناسبك!',
    description: 'ابدأ من التصنيف اللي يهمك واستكشف الأنشطة الموجودة فيه.',
    Icon: SparklesIcon,
  },
  {
    id: 'details',
    label: 'تفاصيل أكتر',
    headline: 'قبل ما تتحرك...',
    accent: 'خد فكرة الأول!',
    description: 'شوف صور النشاط وتفاصيله واعرف بيقدم إيه قبل ما تختار.',
    Icon: StoreIcon,
  },
  {
    id: 'location',
    label: 'الموقع',
    headline: 'عايز تعرف المكان فين؟',
    accent: 'شوفه على الخريطة!',
    description: 'اتعرّف على عنوان النشاط وموقعه قبل ما تروح.',
    Icon: MapPinIcon,
  },
  {
    id: 'offers',
    label: 'الجديد والعروض',
    headline: 'بتحب اللقطة الحلوة؟',
    accent: 'تابع الجديد!',
    description: 'اكتشف العروض والأنشطة الجديدة اللي بتظهر في منطقتك.',
    Icon: TagIcon,
  },
  {
    id: 'owners',
    label: 'لأصحاب الأنشطة',
    headline: 'صاحب نشاط؟',
    accent: 'نوّر للناس على شغلك!',
    description: 'عرّف أهل منطقتك بنشاطك والخدمات اللي بتقدمها.',
    Icon: StoreIcon,
  },
] as const

export default function HomeHeroMessages() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isEngaged, setIsEngaged] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!query) return

    const updatePreference = () => setReducedMotion(query.matches)
    updatePreference()
    query.addEventListener?.('change', updatePreference)

    return () => query.removeEventListener?.('change', updatePreference)
  }, [])

  useEffect(() => {
    if (isEngaged || isPaused || reducedMotion) return

    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % SCENES.length)
    }, ROTATION_INTERVAL)

    return () => window.clearInterval(interval)
  }, [isEngaged, isPaused, reducedMotion])

  const showScene = (index: number) => {
    setActiveIndex((index + SCENES.length) % SCENES.length)
  }

  const scene = SCENES[activeIndex]
  const SceneIcon = scene.Icon

  return (
    <section
      className={styles.showcase}
      aria-label="مميزات EAH"
      onPointerEnter={() => setIsEngaged(true)}
      onPointerLeave={() => setIsEngaged(false)}
      onFocusCapture={() => setIsEngaged(true)}
      onBlurCapture={(event) => {
        const nextTarget = event.relatedTarget
        if (!nextTarget || !event.currentTarget.contains(nextTarget as Node)) {
          setIsEngaged(false)
        }
      }}
    >
      <div className={styles.scene} data-scene={scene.id} key={scene.id}>
        <div className={styles.art} aria-hidden="true">
          <span className={styles.artOrbit} />
          <span className={styles.artSpark}>✦</span>
          <span className={styles.artIcon}>
            <SceneIcon size={31} />
          </span>
          <span className={styles.artIndex}>
            {String(activeIndex + 1).padStart(2, '0')}
          </span>
        </div>

        <div className={styles.copy}>
          <span className={styles.eyebrow}>
            <span className={styles.eyebrowDot} />
            {scene.label}
          </span>
          <h2 className={styles.title}>
            <span>{scene.headline}</span>
            <strong>{scene.accent}</strong>
          </h2>
          <p className={styles.description}>{scene.description}</p>
        </div>
      </div>

      <div className={styles.controls}>
        <div className={styles.progress} role="group" aria-label="اختيار ميزة">
          {SCENES.map((item, index) => (
            <button
              key={item.id}
              className={index === activeIndex ? styles.progressActive : styles.progressItem}
              type="button"
              aria-label={`عرض: ${item.label}`}
              aria-current={index === activeIndex ? 'true' : undefined}
              onClick={() => showScene(index)}
            />
          ))}
        </div>

        <div className={styles.actions}>
          <button
            className={styles.controlButton}
            type="button"
            aria-label="الميزة السابقة"
            title="الميزة السابقة"
            onClick={() => showScene(activeIndex - 1)}
          >
            <ArrowLeftIcon size={15} />
          </button>
          <button
            className={styles.pauseButton}
            type="button"
            aria-label={isPaused ? 'استئناف عرض المميزات' : 'إيقاف عرض المميزات'}
            aria-pressed={isPaused}
            title={isPaused ? 'استئناف العرض' : 'إيقاف العرض'}
            onClick={() => setIsPaused((paused) => !paused)}
          >
            {isPaused ? (
              <span className={styles.playMark} aria-hidden="true" />
            ) : (
              <span className={styles.pauseMark} aria-hidden="true">
                <i />
                <i />
              </span>
            )}
          </button>
          <button
            className={styles.controlButton}
            type="button"
            aria-label="الميزة التالية"
            title="الميزة التالية"
            onClick={() => showScene(activeIndex + 1)}
          >
            <ArrowLeftIcon size={15} className={styles.nextArrow} />
          </button>
        </div>
      </div>
    </section>
  )
}
