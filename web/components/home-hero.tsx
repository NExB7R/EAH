import { Suspense } from 'react'
import Logo from './logo'
import HomeSearchForm from './home-search-form'
import CategoryChips, { CategoryChipsFallback } from './category-chips'
import MarqueeSlot from './marquee-slot'
import { CrownIcon, LocationIcon } from './icons'
import HomeHeroMessages from './home-hero-messages'
import { getAppTexts } from '@/lib/data/app-texts'
import { DEFAULT_FLAGS, getFeatureFlags } from '@/lib/features'
import styles from './home-hero.module.css'
import type { SeasonalEdition } from '@/lib/seasonal-edition'

type Props = {
  isLoggedIn: boolean
  hasBusiness: boolean
  qaPreview?: boolean
  seasonalEdition?: SeasonalEdition | null
}

export default async function HomeHero({
  isLoggedIn,
  hasBusiness,
  qaPreview = false,
  seasonalEdition = null,
}: Props) {
  const [texts, flags] = await Promise.all([
    getAppTexts(),
    getFeatureFlags().catch(() => DEFAULT_FLAGS),
  ])

  return (
    <section
      className={styles.hero}
      data-logged={isLoggedIn}
      data-has-biz={hasBusiness}
      data-seasonal-edition={seasonalEdition ?? undefined}
    >
      <div className={styles.ambient} aria-hidden />
      <div className={styles.grid} aria-hidden />

      <div className={styles.content}>
        <div className={styles.shibinSign}>
          <span className={styles.signIcon} aria-hidden>
            <LocationIcon size={14} />
          </span>
          <span className={styles.signText}>{texts.hero_sign}</span>
        </div>

        <div className={styles.heroFeatureRow}>
          <div className={styles.logoWrap}>
            <Logo size="lg" variant="full" highPriority />
            <span className={styles.logoSlogan}>{texts.hero_slogan}</span>
          </div>

          <div className={styles.storyWrap}>
            <h1 className={styles.hook} elementtiming="hero-h1">
              <span className={styles.hookAccent} data-text={texts.hero_hook_line_1}>
                {texts.hero_hook_line_1}
              </span>
              <span className={styles.crownWrap} aria-hidden>
                <CrownIcon size={32} />
              </span>
              <span className={styles.hookAccent} data-text={texts.hero_hook_line_2}>
                {texts.hero_hook_line_2}
              </span>
            </h1>
            <HomeHeroMessages
              assistantEnabled={flags.ai_agent_enabled}
              qrEnabled={flags.qr_enabled}
            />
          </div>
        </div>

        <div className={styles.searchWrap}>
          <HomeSearchForm qaPreview={qaPreview} />
        </div>

        <div className={styles.marqueeWrap}>
          <Suspense
            fallback={
              <div className={styles.marqueeFallback} aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
            }
          >
            <MarqueeSlot />
          </Suspense>
        </div>

        <div className={styles.categoryWrap}>
          <Suspense fallback={<CategoryChipsFallback qaPreview={qaPreview} />}>
            <CategoryChips qaPreview={qaPreview} />
          </Suspense>
        </div>
      </div>
    </section>
  )
}
