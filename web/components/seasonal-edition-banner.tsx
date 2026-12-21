import Link from 'next/link'
import {
  ArrowLeftIcon,
  GiftIcon,
  SparklesIcon,
  SparkleStarIcon,
  StarIcon,
  SunriseIcon,
} from './icons'
import {
  SEASONAL_EDITION_CATALOG,
  type SeasonalEdition,
} from '@/lib/seasonal-edition'
import styles from './seasonal-edition-banner.module.css'

type Props = {
  edition: SeasonalEdition
  isPreview?: boolean
  qaPreview?: boolean
}

const EDITION_STYLE: Record<SeasonalEdition, string> = {
  'christmas-newyear-2027': styles.christmas!,
  'ramadan-2027': styles.ramadan!,
  'eid-fitr-2027': styles.eid!,
  'sham-nessim-2027': styles.spring!,
  'eid-adha-2027': styles.eidAdha!,
  'mawlid-2027': styles.mawlid!,
  'back-to-school-2027': styles.school!,
}

function SeasonalPrimaryIcon({ edition }: { edition: SeasonalEdition }) {
  switch (edition) {
    case 'christmas-newyear-2027':
      return <SparkleStarIcon size={17} />
    case 'sham-nessim-2027':
      return <SunriseIcon size={17} />
    case 'eid-fitr-2027':
    case 'eid-adha-2027':
      return <GiftIcon size={17} />
    case 'mawlid-2027':
      return <SparklesIcon size={17} />
    default:
      return <StarIcon size={17} />
  }
}

function SeasonalArtwork({ edition }: { edition: SeasonalEdition }) {
  switch (edition) {
    case 'christmas-newyear-2027':
      return (
        <svg viewBox="0 0 190 170" focusable="false">
          <path
            className={styles.lanternLine}
            d="M95 26 62 76h19l-29 44h86l-29-44h19Z"
          />
          <path className={styles.lanternLine} d="M95 120v22m-18 0h36" />
          <path
            className={styles.star}
            d="m95 12 4 9 10 1-8 6 2 10-8-5-8 5 2-10-8-6 10-1Z"
          />
          <circle className={styles.spark} cx="36" cy="40" r="2.5" />
          <circle className={styles.spark} cx="152" cy="34" r="2.5" />
          <circle className={styles.spark} cx="160" cy="96" r="2" />
          <circle className={styles.spark} cx="30" cy="108" r="2" />
        </svg>
      )
    case 'sham-nessim-2027':
      return (
        <svg viewBox="0 0 190 170" focusable="false">
          <circle className={styles.moon} cx="95" cy="84" r="34" />
          <path
            className={styles.lanternLine}
            d="M95 28v14m0 84v14M39 84h14m84 0h14M55 44l10 10m60 60 10 10m0-80-10 10m-60 60-10 10"
          />
          <circle className={styles.spark} cx="42" cy="128" r="3" />
          <circle className={styles.spark} cx="150" cy="42" r="2.5" />
        </svg>
      )
    case 'eid-adha-2027':
      return (
        <svg viewBox="0 0 190 170" focusable="false">
          <path
            className={styles.moon}
            d="M119 18a51 51 0 1 0 43 82A57 57 0 0 1 119 18Z"
          />
          <path
            className={styles.eidArch}
            d="M28 143V91a67 67 0 0 1 134 0v52"
          />
          <path
            className={styles.star}
            d="m56 48 5 11 12 1-9 7 3 12-11-6-11 6 3-12-9-7 12-1Z"
          />
          <circle className={styles.spark} cx="148" cy="108" r="3" />
          <circle className={styles.spark} cx="92" cy="24" r="2.5" />
        </svg>
      )
    case 'mawlid-2027':
      return (
        <svg viewBox="0 0 190 170" focusable="false">
          <path
            className={styles.moon}
            d="M124 22a46 46 0 1 0 38 74A52 52 0 0 1 124 22Z"
          />
          <path
            className={styles.lanternLine}
            d="M46 0v32m0 0h26l-4 10 6 10v32H44V52l6-10Z"
          />
          <path
            className={styles.star}
            d="m98 46 4 9 10 1-8 6 2 10-8-5-8 5 2-10-8-6 10-1Z"
          />
          <circle className={styles.spark} cx="152" cy="30" r="2.5" />
          <circle className={styles.spark} cx="86" cy="124" r="2.5" />
        </svg>
      )
    case 'back-to-school-2027':
      return (
        <svg viewBox="0 0 190 170" focusable="false">
          <rect
            className={styles.lanternLine}
            x="48"
            y="34"
            width="92"
            height="104"
            rx="12"
          />
          <path
            className={styles.lanternLine}
            d="M72 34v104M88 64h34M88 86h34M88 108h24"
          />
          <path
            className={styles.star}
            d="m150 38 4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1Z"
          />
          <circle className={styles.spark} cx="32" cy="126" r="2.5" />
        </svg>
      )
    case 'ramadan-2027':
      return (
        <svg viewBox="0 0 190 170" focusable="false">
          <path
            className={styles.moon}
            d="M119 18a51 51 0 1 0 43 82A57 57 0 0 1 119 18Z"
          />
          <path
            className={styles.star}
            d="m57 40 5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1Z"
          />
          <path className={styles.lanternLine} d="M38 0v34m18 0v14" />
          <path
            className={styles.lantern}
            d="M27 34h22l-3 8 5 8v25H25V50l5-8Zm2 18h18m-15-7h12m-11 27h10m-5-7v7"
          />
          <circle className={styles.spark} cx="153" cy="28" r="2.5" />
          <circle className={styles.spark} cx="91" cy="116" r="2" />
        </svg>
      )
    case 'eid-fitr-2027':
      return (
        <svg viewBox="0 0 190 170" focusable="false">
          <path
            className={styles.moon}
            d="M119 18a51 51 0 1 0 43 82A57 57 0 0 1 119 18Z"
          />
          <path
            className={styles.eidArch}
            d="M28 143V91a67 67 0 0 1 134 0v52M45 143V95a50 50 0 0 1 100 0v48"
          />
          <path
            className={styles.star}
            d="m57 40 5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1Z"
          />
          <path
            className={styles.star}
            d="m145 100 4 9 10 1-8 6 2 10-8-5-8 5 2-10-8-6 10-1Z"
          />
          <circle className={styles.spark} cx="91" cy="24" r="2.5" />
        </svg>
      )
  }
}

export default function SeasonalEditionBanner({
  edition,
  isPreview = false,
  qaPreview = false,
}: Props) {
  const meta = SEASONAL_EDITION_CATALOG[edition]
  const exploreHref = qaPreview ? '/explore?qaPreview=1' : '/explore'
  const offersHref = qaPreview ? '/offers?qaPreview=1' : '/offers'

  return (
    <section
      className={`${styles.section} ${EDITION_STYLE[edition]}`}
      aria-labelledby="seasonal-edition-title"
      data-edition={edition}
    >
      <div className={styles.panel}>
        <div className={styles.art} aria-hidden="true">
          <SeasonalArtwork edition={edition} />
        </div>

        <div className={styles.content}>
          <div className={styles.meta}>
            <span className={styles.eyebrow}>{meta.eyebrow}</span>
            {isPreview && <span className={styles.previewTag}>معاينة أدمن</span>}
          </div>
          <h2 className={styles.title} id="seasonal-edition-title">
            {meta.title}
          </h2>
          <p className={styles.description}>{meta.description}</p>
          <div className={styles.actions}>
            <Link href={exploreHref} className={styles.primaryAction}>
              <SeasonalPrimaryIcon edition={edition} />
              <span>{meta.primaryCta}</span>
              <ArrowLeftIcon size={15} />
            </Link>
            <Link href={offersHref} className={styles.secondaryAction}>
              <SparklesIcon size={16} />
              <span>{meta.secondaryCta}</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
