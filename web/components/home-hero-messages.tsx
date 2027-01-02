'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import {
  ArrowLeftIcon,
  BellIcon,
  CheckCircleIcon,
  CrownGoldIcon,
  MapPinIcon,
  MicIcon,
  NavigationIcon,
  QrCodeIcon,
  SearchIcon,
  ShareIcon,
  ShieldCheckIcon,
  StoreIcon,
  TagIcon,
} from '@/components/icons'
import styles from './home-hero-messages.module.css'

const ROTATION_INTERVAL = 5200

// Story copy is intentionally centralized so the owner can refine the script without redesigning the component.
const SCENES = [
  {
    id: 'beginning',
    label: 'الفصل الأول · الحكاية',
    headline: 'من قلب شبين القناطر...',
    accent: 'بدأت الحكاية.',
    description:
      'EAH دليل محلي بيجمع الأنشطة والخدمات والمشروعات في مكان واحد، ويقرّب لك كل اللي حواليك.',
    Icon: MapPinIcon,
  },
  {
    id: 'search',
    label: 'اكتشف بطريقتك',
    headline: 'مش لازم تعرف اسم المكان...',
    accent: 'اكتب أو قوله بصوتك.',
    description: 'بحث يفهم تعبيرات مصرية شائعة، مع تصنيفات وفلاتر تساعدك توصل للي بتدور عليه.',
    Icon: SearchIcon,
    SecondaryIcon: MicIcon,
  },
  {
    id: 'assistant',
    label: 'مش لازم تدور لوحدك',
    headline: 'محتار تبدأ منين؟',
    accent: 'اسأل EAH AI.',
    description:
      'المساعد الذكي يساعدك تكتشف الأنشطة والعروض والترند، وتسأل عن التفاصيل اللي تهمك قبل ما تختار.',
    Icon: CrownGoldIcon,
  },
  {
    id: 'nearby',
    label: 'المكان الأقرب ليك',
    headline: 'والقريب منك؟',
    accent: 'يبقى أقرب وأسهل.',
    description:
      'بموافقتك على الموقع، نرتّب الأنشطة القريبة حسب المسافة ونساعدك تفتح اتجاهات الوصول على الخريطة.',
    Icon: NavigationIcon,
  },
  {
    id: 'details',
    label: 'اختار على بيّنة',
    headline: 'قبل ما تختار...',
    accent: 'اعرف النشاط من كل ناحية.',
    description:
      'شوف الصور والخدمات أو المنيو، مواعيد العمل، الفروع، العنوان، ووسائل التواصل المتاحة في صفحة واحدة.',
    Icon: StoreIcon,
  },
  {
    id: 'discovery',
    label: 'كل يوم فرصة جديدة',
    headline: 'عروض ومميز وترند...',
    accent: 'ومشروعات لسه بتبدأ.',
    description:
      'اكتشف الأنشطة المميزة، والعروض السارية، والترند، والمشروعات الجديدة المنشورة والمعتمدة.',
    Icon: TagIcon,
  },
  {
    id: 'connect',
    label: 'تواصل بطريقتك',
    headline: 'لقيت اللي يناسبك؟',
    accent: 'تواصل أو شارك أو اطلب.',
    description:
      'اتصل أو افتح واتساب وشارك صفحة النشاط بسهولة. ولو فعّل الطلب أونلاين، اطلب من EAH وتابع حالته.',
    Icon: ShareIcon,
  },
  {
    id: 'account',
    label: 'تجربتك مستمرة',
    headline: 'وحسابك يسهّل عليك...',
    accent: 'احفظ وتابع وارجع.',
    description:
      'التصفح والاكتشاف مجانيين. ابدأ كزائر، ولما تسجّل اجمع مفضلاتك وتابع الأنشطة واستقبل إشعاراتها، واكسب نقاط ومكافآت من التفاعل والدعوات، وراجع طلباتك وشارك برأيك بعد تجربتك.',
    Icon: BellIcon,
  },
  {
    id: 'owners',
    label: 'لصاحب النشاط كمان',
    headline: 'نشاطك يستحق يتشاف...',
    accent: 'ومكانه وسط أهل منطقته.',
    description:
      'بعد مراجعة نشاطك واعتماده ونشره، اعرض صورك وخدماتك وفروعك ومواعيدك. البداية الأساسية مجانية بلا رسوم تسجيل أو عمولة على الطلبات، والباقات الإضافية اختيارية حسب احتياجك.',
    Icon: StoreIcon,
  },
  {
    id: 'suggest',
    label: 'كل فكرة ليها مكان',
    headline: 'نشاطك مش موجود؟',
    accent: 'اقترح علينا فكرتك.',
    description:
      'نشاطك من مجال جديد أو تخصصه مش موجود؟ شوف قنوات التواصل الرسمية المتاحة. نراجع المقترحات وندرس أنسب تصنيف أو قسم قبل اعتماد إضافته للدليل.',
    link: { href: '/contact', label: 'شوف قنوات التواصل' },
    Icon: TagIcon,
  },
  {
    id: 'management',
    label: 'إدارة ونمو',
    headline: 'كل شغلك في مكان واحد...',
    accent: 'تابع وطور بوضوح.',
    description:
      'من لوحة صاحب النشاط، نظّم بياناتك وفروعك وعروضك وطلباتك، وتابع الإشعارات ومؤشرات الزيارات والتواصل. التقارير المتقدمة حسب الباقة.',
    Icon: CheckCircleIcon,
  },
  {
    id: 'qr',
    label: 'خلّي الناس توصل لك',
    headline: 'رابطك وQR في إيدك...',
    accent: 'اطبع وشارك بسهولة.',
    description:
      'أنشئ رمز نشاطك، حمّله PNG، اطبعه على الواجهة أو المنيو، وشارك رابط صفحتك على واتساب أو من جهازك.',
    Icon: QrCodeIcon,
  },
  {
    id: 'trust',
    label: 'الثقة والمساعدة',
    headline: 'الثقة مش مجرد رقم...',
    accent: 'وكل مؤشر له دليل.',
    description:
      'توثيق الإدارة بعد المراجعة، وتقييمات مرتبطة بطلبات مكتملة ومعتمدة، وسجل تعاملات فعلي؛ كل مؤشر بمعناه من غير رقم ثقة مضلل. موقعك بموافقتك، وبياناتك مش للبيع. ومركز المساعدة ومساعد الدعم الفني عند تفعيله يرشدوك، وقنوات التواصل الرسمية تظهر بعد اعتمادها.',
    Icon: ShieldCheckIcon,
  },
  {
    id: 'future',
    label: 'الفصل الأخير · اللي جاي',
    headline: 'EAH بتكبر معاك...',
    accent: 'والحكاية لسه بتبدأ.',
    description:
      'ثبّت EAH كتطبيق ويب على الأجهزة والمتصفحات المتوافقة. واللي جاي: ذكاء للخرائط، ومساحات ظهور وإعلانات، وتطوير الأوفلاين، ومراجعة البحث بالرقم، وقنوات تواصل أوضح ومباشرة مع الإدارة. كل إضافة تدخل بعد دراستها واختبارها، مع تحسينات مستمرة للسرعة والأمان والخصوصية. فلسطين في القلب؛ وأي مبادرة دعم هنعلنها بتفاصيل موثقة.',
    Icon: CrownGoldIcon,
  },
] as const

const getScenes = (assistantEnabled: boolean, qrEnabled: boolean) =>
  SCENES.filter(
    (scene) => (assistantEnabled || scene.id !== 'assistant') && (qrEnabled || scene.id !== 'qr'),
  )

type Props = {
  assistantEnabled?: boolean
  qrEnabled?: boolean
}

export default function HomeHeroMessages({ assistantEnabled = true, qrEnabled = true }: Props) {
  const scenes = getScenes(assistantEnabled, qrEnabled)
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const safeIndex = Math.min(activeIndex, scenes.length - 1)
  const scene = scenes[safeIndex] ?? SCENES[0]
  const SceneIcon = scene.Icon
  const SecondarySceneIcon = 'SecondaryIcon' in scene ? scene.SecondaryIcon : undefined
  const progress = (safeIndex + 1) / scenes.length
  const replay = safeIndex === scenes.length - 1
  const sceneLink = 'link' in scene ? scene.link : null

  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!query) return

    const updatePreference = () => setReducedMotion(query.matches)
    updatePreference()
    query.addEventListener?.('change', updatePreference)

    return () => query.removeEventListener?.('change', updatePreference)
  }, [])

  // Playback is opt-in; manual browsing never advances while the visitor is reading.
  useEffect(() => {
    if (!isPlaying || reducedMotion || replay) return

    const timeout = window.setTimeout(() => {
      const nextIndex = Math.min(safeIndex + 1, scenes.length - 1)
      setActiveIndex(nextIndex)
      if (nextIndex === scenes.length - 1) setIsPlaying(false)
    }, ROTATION_INTERVAL)

    return () => window.clearTimeout(timeout)
  }, [isPlaying, reducedMotion, replay, safeIndex, scenes.length])

  const move = (direction: -1 | 1) => {
    setIsPlaying(false)
    setActiveIndex((current) => Math.min(Math.max(current + direction, 0), scenes.length - 1))
  }

  return (
    <section
      className={styles.showcase}
      aria-label="حكاية EAH"
      onPointerEnter={() => setIsPlaying(false)}
      onFocusCapture={() => setIsPlaying(false)}
    >
      <div className={styles.scene} data-scene={scene.id} key={scene.id}>
        <div className={styles.copy}>
          <span className={styles.eyebrow}>
            <span className={styles.eyebrowDot} />
            {scene.label}
          </span>
          <h2
            className={styles.title}
            aria-label={`${scene.headline} ${scene.accent}`}
            aria-live="polite"
            aria-atomic="true"
          >
            <span>{scene.headline}</span>
            <strong>{scene.accent}</strong>
          </h2>
          <p className={styles.description}>{scene.description}</p>
          {sceneLink && (
            <Link href={sceneLink.href} className={styles.sceneLink}>
              {sceneLink.label}
              <ArrowLeftIcon size={14} />
            </Link>
          )}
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

        <div className={styles.actions} role="group" aria-label="التحكم في الحكاية">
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
              aria-label={replay ? 'إعادة الحكاية' : isPlaying ? 'إيقاف الحكاية' : 'تشغيل الحكاية'}
              aria-pressed={replay ? undefined : isPlaying}
              title={replay ? 'إعادة الحكاية' : isPlaying ? 'إيقاف الحكاية' : 'تشغيل الحكاية'}
              onClick={() => {
                if (replay) {
                  setActiveIndex(0)
                  setIsPlaying(true)
                } else {
                  setIsPlaying((playing) => !playing)
                }
              }}
            >
              {!isPlaying ? (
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
