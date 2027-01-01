import type { ReactNode } from 'react'
import styles from './explore-opening.module.css'

type Props = {
  contextLabel: string
  resultCount: number | null
  query?: string
  children: ReactNode
}

export default function ExploreOpening({ contextLabel, resultCount, query = '', children }: Props) {
  const formattedCount =
    resultCount === null ? null : new Intl.NumberFormat('ar-EG').format(resultCount)
  const hasContextLabel = contextLabel.trim().length > 0 && contextLabel !== 'اكتشف'

  return (
    <section className={styles.opening} aria-labelledby="explore-opening-title">
      <div className={styles.openingHead}>
        <div className={styles.intro}>
          <p className={styles.eyebrow}>
            <span className={styles.eyebrowMark} aria-hidden="true" />
            دليل محلي من قلب شبين القناطر
          </p>

          <h1 className={styles.title} id="explore-opening-title">
            اكتشف <span className={styles.titleAccent}>عالمك</span>
          </h1>

          <p className={styles.description}>
            {query ? (
              <>
                بنفتّش معاك عن <span className={styles.query}>{query}</span> وسط الأنشطة والخدمات
                المنشورة.
              </>
            ) : (
              'أماكن وخدمات وحكايات قريبة منك. ابدأ بكلمة، أو اختار طريقك واكتشف اللي يناسب يومك.'
            )}
          </p>

          <div className={styles.meta}>
            {hasContextLabel && <span className={styles.context}>{contextLabel}</span>}
            <span
              className={styles.resultCount}
              aria-label={
                formattedCount === null
                  ? 'عدد النتائج غير متاح مؤقتًا'
                  : formattedCount + ' نتيجة ظاهرة'
              }
            >
              {formattedCount === null ? (
                'النتائج غير متاحة مؤقتًا'
              ) : (
                <>
                  <strong>{formattedCount}</strong>
                  <span>نتيجة ظاهرة</span>
                </>
              )}
            </span>
          </div>
        </div>

        <div className={styles.visual} aria-hidden="true">
          <div className={styles.visualHalo} />
          <svg className={styles.routeArt} viewBox="0 0 440 250" fill="none">
            <path
              className={styles.streetLine}
              d="M18 196C77 169 95 98 163 111C226 123 223 204 290 184C345 167 352 93 420 65"
            />
            <path
              className={styles.streetLineMuted}
              d="M35 46C93 75 107 152 177 159C242 166 271 70 330 79C371 85 386 121 416 139"
            />
            <path
              className={styles.routePath}
              pathLength="1"
              d="M18 196C77 169 95 98 163 111C226 123 223 204 290 184C345 167 352 93 420 65"
            />
            <circle className={styles.routeNode} cx="18" cy="196" r="7" />
            <circle className={styles.routeNode} cx="163" cy="111" r="7" />
            <circle className={styles.routeNode} cx="290" cy="184" r="7" />
            <circle className={styles.routeNodeActive} cx="420" cy="65" r="10" />
            <circle className={styles.routeNodePulse} cx="420" cy="65" r="18" />
            <path
              className={styles.compass}
              d="M367 18L377 48L407 58L377 68L367 98L357 68L327 58L357 48L367 18Z"
            />
          </svg>
          <div className={styles.visualLabel}>
            <span className={styles.visualLabelDot} />
            من منطقتك… لعالم أوسع
          </div>
          <span className={styles.visualWordmark}>EAH</span>
        </div>
      </div>

      <div className={styles.controls}>{children}</div>
    </section>
  )
}
