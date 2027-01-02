import { readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const COMPONENT_PATH = join(__dirname, '..', 'components', 'logo.tsx')
const COMPONENT_CSS_PATH = join(__dirname, '..', 'components', 'logo.module.css')
const HOME_HERO_PATH = join(__dirname, '..', 'components', 'home-hero.tsx')
const WORDMARK_PATH = join(__dirname, '..', 'public', 'eah-word.webp')
const LAMP_PATH = join(__dirname, '..', 'public', 'eah-crown.webp')

describe('EAH shared lamp-and-smoke identity', () => {
  const component = readFileSync(COMPONENT_PATH, 'utf-8')
  const css = readFileSync(COMPONENT_CSS_PATH, 'utf-8')
  const homeHero = readFileSync(HOME_HERO_PATH, 'utf-8')

  it('uses the official smoke wordmark and lantern artwork as separate layers', () => {
    expect(component).toContain('src="/eah-word.webp"')
    expect(component).toContain('src="/eah-crown.webp"')
    expect(component).toContain('isWordmark')
    expect(component).not.toContain('<svg')
    expect(statSync(WORDMARK_PATH).size).toBeGreaterThan(30_000)
    expect(statSync(LAMP_PATH).size).toBeGreaterThan(20_000)
  })

  it('reveals the smoke through opacity and transform on pointer focus and touch', () => {
    expect(component).toContain("event.pointerType !== 'touch'")
    expect(component).toContain("'data-active': touchActive")
    expect(css).toContain("data-active='true'")
    expect(css).toContain(':focus-visible')
    expect(css).toContain('opacity: 0')
    expect(css).toContain('opacity: 1')
    expect(css).toContain('transform: translate3d')
    expect(component).not.toContain('preventDefault()')
    expect(component).not.toContain('stopPropagation()')
  })

  it('respects reduced-motion preferences and retains a complete static wordmark', () => {
    expect(css).toContain('@media (prefers-reduced-motion: reduce)')
    expect(css).toContain('transition: none')
    expect(css).toContain('opacity: 1')
  })

  it('keeps one shared identity beside the existing story-led homepage hero', () => {
    expect(homeHero).toContain('<Logo size="lg" variant="full" highPriority />')
    expect(homeHero).toContain('{texts.hero_slogan}')
    expect(homeHero).toContain('<HomeHeroMessages')
    expect(homeHero).not.toContain('HeroLamp')
  })
})
