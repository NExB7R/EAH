'use client'

import { useEffect, useState } from 'react'
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  CrownGoldIcon,
  MapPinIcon,
  MicIcon,
  SearchIcon,
  StoreIcon,
  TagIcon,
} from '@/components/icons'
import styles from './home-hero-messages.module.css'

const ROTATION_INTERVAL = 5200

// Story copy is intentionally centralized so the owner can refine the script without redesigning the component.
const SCENES = [
  {
    id: 'beginning',
    label: 'الفصل الأول · البداية',
    headline: 'من قلب شبين القناطر...',
    accent: 'بدأت الحكاية.',
    description: 'EAH دليل محلي بيقرّب لك الأنشطة والخدمات اللي حواليك، ويجمعها في مكان واحد.',
    Icon: MapPinIcon,
  },
  {
    id: 'search',
    label: 'اكتشف بطريقتك',
    headline: 'اكتب اللي في بالك...',
    accent: 'أو قوله بصوتك.',
    description: 'بحث ذكي وبحث صوتي يساعدوك توصل للأنشطة والخدمات اللي بتدور عليها من غير لفّ كتير.',
    Icon: SearchIcon,
    SecondaryIcon: MicIcon,
  },
  {
    id: 'assistant',
    label: 'مش لازم تدور لوحدك',
    headline: 'محتار تبدأ منين؟',
    accent: 'اسأل EAH AI.',
    description: 'مساعدك الذكي يساعدك تكتشف الأنشطة والعروض والترند، وتسأل عن اللي يهمك.',
    Icon: CrownGoldIcon,
  },
  {
    id: 'details',
    label: 'اختار على بيّنة',
    headline: 'لقيت حاجة عجبتك؟',
    accent: 'اعرفها من كل ناحية.',
    description: 'شوف تفاصيل النشاط وصوره وموقعه ووسائل التواصل المتاحة قبل ما تختار.',
    Icon: StoreIcon,
  },
  {
    id: 'owners',
    label: 'وصاحب النشاط؟',
    headline: 'مكانك في الحكاية...',
    accent: 'خلّي الناس تعرفك.',
    description: 'اعرض نشاطك وخدماتك وعروضك، وتابع شغلك من مساحة مخصصة لصاحب النشاط.',
    Icon: StoreIcon,
  },
  {
    id: 'free',
    label: 'البداية من غير تكلفة',
    headline: 'التسجيل مجاني...',
    accent: 'ومفيش عمولة على الطلبات.',
    description: 'الباقة الأساسية مجانية، والباقات الإضافية اختيارية حسب احتياج نشاطك.',
    Icon: CheckCircleIcon,
  },
  {
    id: 'finale',
    label: 'الفصل الأخير · البداية الجديدة',
    headline: 'من أول ما تدور...',
    accent: 'لحد ما تلاقي اللي يناسبك.',
    description: 'ابدأ من البحث اللي تحت، واكتشف منطقتك بشكل جديد. حكاية EAH لسه بتبدأ.',
    Icon: TagIcon,
  },
] as const

const SCENES_WITHOUT_ASSISTANT = SCENES.filter((scene) => scene.id !== 'assistant')

type Props = {
  assistantEnabled?: boolean
}

export default function HomeHeroMessages({ assistantEnabled = true }: Props) {
  const scenes = assistantEnabled ? SCENES : SCENES_WITHOUT_ASSISTANT
  const [activeIndex, setActiveIndex] = useState(0)
  const [isEngaged, setIsEngaged] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const safeIndex = Math.min(activeIndex, scenes.length - 1)
  const scene = scenes[safeIndex] ?? SCENES[0]
  const SceneIcon = scene.Icon
  const SecondarySceneIcon = 'SecondaryIcon' in scene ? scene.SecondaryIcon : undefined
  const progress = (safeIndex + 1) / scenes.length
  const replay = safeIndex === scenes.length - 1

  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!query) return

    const updatePreference = () => setReducedMotion(query.matches)
    updatePreference()
    query.addEventListener?.('change', updatePreference)

    return () => query.removeEventListener?.('change', updatePreference)
  }, [])

  useEffect(() => {
    if (safeIndex !== activeIndex) setActiveIndex(safeIndex)
  }, [activeIndex, safeIndex])

  // Tell the story once, then stop. Never loop indefinitely or compete with reading.
  useEffect(() => {
    if (isEngaged || isPaused || reducedMotion || replay) return

    const timeout = window.setTimeout(() => {
      setActiveIndex((current) => Math.min(current + 1, scenes.length - 1))
    }, ROTATION_INTERVAL)

    return () => window.clearTimeout(timeout)
  }, [isEngaged, isPaused, reducedMotion, replay, safeIndex, scenes.length])

  const move = (direction: -1 | 1) => {
    setActiveIndex((current) => Math.min(Math.max(current + direction, 0), scenes.length - 1))
  }

  return (
    <section
      className={styles.showcase}
      aria-label="حكاية EAH"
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
        <div className={styles.copy}>
          <span className={styles.eyebrow}>
            <span className={styles.eyebrowDot} />
            {scene.label}
          </span>
          <h2 className={styles.title} aria-label={`${scene.headline} ${scene.accent}`}>
            <span>{scene.headline}</span>
            <strong>{scene.accent}</strong>
          </h2>
          <p className={styles.description}>{scene.description}</p>
        </div>

        <div className={styles.art} aria-hidden="true">
          <span className={styles.artOrbit} />
          <span className={styles.artSpark}>✦</span>
          <span className={styles.artIcon}>
            <SceneIcon size={31} />
          </span>
          {SecondarySceneIcon && (
            <span className={styles.artSecondaryIcon}>
              <SecondarySceneIcon size={15} />
            </span>
          )}
          <span className={styles.artIndex}>{String(safeIndex + 1).padStart(2, '0')}</span>
        </div>
      </div>

      <div className={styles.controls}>
        <div className={styles.progressGroup}>
          <span
            className={styles.progressCount}
            aria-label={`الفصل ${safeIndex + 1} من ${scenes.length}`}
          >
            {String(safeIndex + 1).padStart(2, '0')}
            <span aria-hidden="true"> / {String(scenes.length).padStart(2, '0')}</span>
          </span>
          <span className={styles.progressTrack} aria-hidden="true">
            <span className={styles.progressFill} style={{ transform: `scaleX(${progress})` }} />
          </span>
        </div>

        <div className={styles.actions}>
          <button
            className={styles.controlButton}
            type="button"
            aria-label="المشهد السابق"
            title="المشهد السابق"
            onClick={() => move(-1)}
            disabled={safeIndex === 0}
          >
            <ArrowLeftIcon size={17} />
          </button>

          {!reducedMotion && (
            <button
              className={styles.pauseButton}
              type="button"
              aria-label={replay ? 'إعادة الحكاية' : isPaused ? 'استكمال الحكاية' : 'إيقاف الحكاية'}
              aria-pressed={replay ? undefined : isPaused}
              title={replay ? 'إعادة الحكاية' : isPaused ? 'استكمال الحكاية' : 'إيقاف الحكاية'}
              onClick={() => {
                if (replay) {
                  setActiveIndex(0)
                  setIsPaused(false)
                } else {
                  setIsPaused((paused) => !paused)
                }
              }}
            >
              {replay || isPaused ? (
                <span className={styles.playMark} aria-hidden="true" />
              ) : (
                <span className={styles.pauseMark} aria-hidden="true">
                  <i />
                  <i />
                </span>
              )}
            </button>
          )}

          <button
            className={styles.controlButton}
            type="button"
            aria-label="المشهد التالي"
            title="المشهد التالي"
            onClick={() => move(1)}
            disabled={safeIndex === scenes.length - 1}
          >
            <ArrowLeftIcon size={17} className={styles.nextArrow} />
          </button>
        </div>
      </div>
    </section>
  )
}
