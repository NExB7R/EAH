import Link from 'next/link'
import { ArrowLeftIcon, GiftIcon, SparklesIcon, StarIcon } from './icons'
import type { SeasonalEdition } from '@/lib/seasonal-edition'
import styles from './seasonal-edition-banner.module.css'

type Props = {
  edition: SeasonalEdition
  isPreview?: boolean
  qaPreview?: boolean
}

const COPY = {
  'ramadan-2027': {
    eyebrow: 'RAMADAN 1448 · EAH SPECIAL EDITION',
    title: 'رمضان يجمعنا… واللي محتاجه أقرب',
    description:
      'اكتشف الأنشطة والخدمات القريبة، وتابع العروض المتاحة في منطقتك طول الشهر الكريم.',
    primary: 'اكتشف الأنشطة',
    secondary: 'شوف العروض',
    Icon: StarIcon,
  },
  'eid-fitr-2027': {
    eyebrow: 'EID AL-FITR · EAH SPECIAL EDITION',
    title: 'فرحة العيد تبدأ من منطقتك',
    description:
      'رتّب خروجاتك واكتشف الأنشطة والخدمات والعروض المتاحة حواليك في أيام العيد.',
    primary: 'خطط لخروجة',
    secondary: 'استكشف العروض',
    Icon: GiftIcon,
  },
} satisfies Record<SeasonalEdition, {
  eyebrow: string
  title: string
  description: string
  primary: string
  secondary: string
  Icon: typeof StarIcon
}>

export default function SeasonalEditionBanner({
  edition,
  isPreview = false,
  qaPreview = false,
}: Props) {
  const copy = COPY[edition]
  const exploreHref = qaPreview ? '/explore?qaPreview=1' : '/explore'
  const offersHref = qaPreview ? '/offers?qaPreview=1' : '/offers'

  return (
    <section
      className={`${styles.section} ${edition === 'ramadan-2027' ? styles.ramadan : styles.eid}`}
      aria-labelledby="seasonal-edition-title"
      data-edition={edition}
    >
      <div className={styles.panel}>
        <div className={styles.art} aria-hidden="true">
          {edition === 'ramadan-2027' ? (
            <svg viewBox="0 0 190 170" focusable="false">
              <path className={styles.moon} d="M119 18a51 51 0 1 0 43 82A57 57 0 0 1 119 18Z" />
              <path className={styles.star} d="m57 40 5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1Z" />
              <path className={styles.lanternLine} d="M38 0v34m18 0v14" />
              <path className={styles.lantern} d="M27 34h22l-3 8 5 8v25H25V50l5-8Zm2 18h18m-15-7h12m-11 27h10m-5-7v7" />
              <circle className={styles.spark} cx="153" cy="28" r="2.5" />
              <circle className={styles.spark} cx="91" cy="116" r="2" />
            </svg>
          ) : (
            <svg viewBox="0 0 190 170" focusable="false">
              <path className={styles.moon} d="M119 18a51 51 0 1 0 43 82A57 57 0 0 1 119 18Z" />
              <path className={styles.eidArch} d="M28 143V91a67 67 0 0 1 134 0v52M45 143V95a50 50 0 0 1 100 0v48" />
              <path className={styles.star} d="m57 40 5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1Z" />
              <path className={styles.star} d="m145 100 4 9 10 1-8 6 2 10-8-5-8 5 2-10-8-6 10-1Z" />
              <circle className={styles.spark} cx="91" cy="24" r="2.5" />
            </svg>
          )}
        </div>

        <div className={styles.content}>
          <div className={styles.meta}>
            <span className={styles.eyebrow}>{copy.eyebrow}</span>
            {isPreview && <span className={styles.previewTag}>معاينة أدمن</span>}
          </div>
          <h2 className={styles.title} id="seasonal-edition-title">
            {copy.title}
          </h2>
          <p className={styles.description}>{copy.description}</p>
          <div className={styles.actions}>
            <Link href={exploreHref} className={styles.primaryAction}>
              <copy.Icon size={17} />
              <span>{copy.primary}</span>
              <ArrowLeftIcon size={15} />
            </Link>
            <Link href={offersHref} className={styles.secondaryAction}>
              <SparklesIcon size={16} />
              <span>{copy.secondary}</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
