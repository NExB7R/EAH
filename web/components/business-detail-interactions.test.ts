import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const readCss = (file: string) => readFileSync(join(__dirname, file), 'utf-8')

const TABS_CSS = readCss('business-tabs.module.css')
const BRANCH_CSS = readCss('branch-list.module.css')
const REVIEWS_CSS = readCss('reviews-list.module.css')
const REVIEW_CARD_CSS = readCss('review-card.module.css')

describe('business detail interaction and responsive contracts', () => {
  it('keeps key navigation and reply actions at accessible touch sizes', () => {
    expect(TABS_CSS).toMatch(/\.tab\s*\{[^}]*min-height:\s*44px;/)
    expect(TABS_CSS).toMatch(/\.contactItem\s*\{[^}]*min-height:\s*44px;/)
    expect(TABS_CSS).toMatch(/\.mapBtn\s*\{[^}]*min-height:\s*44px;/)
    expect(TABS_CSS).toMatch(/\.lightboxClose\s*\{[^}]*width:\s*44px;[^}]*height:\s*44px;/)
    expect(REVIEWS_CSS).toMatch(/\.ctaBtn\s*\{[^}]*min-height:\s*44px;/)
    expect(REVIEWS_CSS).toMatch(/\.replyCancel,\s*\.replySubmit\s*\{[^}]*min-height:\s*44px;/)
    expect(REVIEW_CARD_CSS).toMatch(/\.replyBtn\s*\{[^}]*min-height:\s*44px;/)
  })

  it('reserves hover feedback for fine pointers rather than touch screens', () => {
    expect(TABS_CSS).toMatch(/@media \(hover: hover\) and \(pointer: fine\)[\s\S]*?\.tab:hover/)
    expect(TABS_CSS).toMatch(
      /@media \(hover: hover\) and \(pointer: fine\)[\s\S]*?\.galleryItem:hover \.galleryImg/,
    )
    expect(BRANCH_CSS).toMatch(/@media \(hover: hover\) and \(pointer: fine\)[\s\S]*?\.item:hover/)
    expect(REVIEW_CARD_CSS).toMatch(
      /@media \(hover: hover\) and \(pointer: fine\)[\s\S]*?\.card:hover \.reportWrap/,
    )
  })

  it('keeps reduced-motion support and short feedback transitions', () => {
    expect(TABS_CSS).toContain('@media (prefers-reduced-motion: reduce)')
    expect(BRANCH_CSS).toContain('@media (prefers-reduced-motion: reduce)')
    expect(REVIEWS_CSS).toContain('@media (prefers-reduced-motion: reduce)')
    expect(REVIEW_CARD_CSS).toContain('@media (prefers-reduced-motion: reduce)')
    expect(REVIEWS_CSS).toContain('transition: width 200ms ease;')
    expect(REVIEWS_CSS).not.toContain('transition: width 400ms ease;')
  })

  it('preserves horizontal tab scrolling and prevents long Arabic content overflow', () => {
    expect(TABS_CSS).toMatch(
      /@media \(max-width: 640px\)[\s\S]*?\.tabs\s*\{[^}]*overflow-x:\s*auto;/,
    )
    expect(BRANCH_CSS).toContain('overflow-wrap: anywhere;')
    expect(REVIEW_CARD_CSS).toContain('overflow-wrap: anywhere;')
  })
})
