import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const GLOBAL_MOTION_CSS = readFileSync(join(__dirname, '..', 'app', 'globals.css'), 'utf-8')
const MOBILE_NAV_CSS = readFileSync(
  join(__dirname, '..', 'components', 'mobile-app-navigation.module.css'),
  'utf-8',
)

const HOME_HERO_CSS = readFileSync(
  join(__dirname, '..', 'components', 'home-hero.module.css'),
  'utf-8',
)

const WORKSPACE_LOADING_CSS = readFileSync(
  join(__dirname, '..', 'components', 'workspace-loading.module.css'),
  'utf-8',
)
const PALESTINE_SUPPORT_CSS = readFileSync(
  join(__dirname, '..', 'app', 'support-palestine', 'support-palestine.module.css'),
  'utf-8',
)

function collectCssFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) return collectCssFiles(path)
    return entry.isFile() && entry.name.endsWith('.css') ? [path] : []
  })
}

const APPLICATION_CSS_FILES = [
  ...collectCssFiles(join(__dirname, '..', 'app')),
  ...collectCssFiles(join(__dirname, '..', 'components')),
]
const AI_WIDGET_CSS = readFileSync(
  join(__dirname, '..', 'components', 'ai-widget.module.css'),
  'utf-8',
)

const MOTION_START = GLOBAL_MOTION_CSS.indexOf('EAH — Unified Motion System')
const MOTION_CSS = GLOBAL_MOTION_CSS.slice(MOTION_START)

describe('performance — motion and first paint contract', () => {
  it('allows one short composited hero entrance and preserves reduced-motion and logo spacing', () => {
    const declarations = [...HOME_HERO_CSS.matchAll(/animation\s*:\s*([^;]+);/gi)]
      .map((match) => match[1]?.trim())

    expect(declarations).toEqual(['eah-hero-arrive 280ms var(--ease-out) both'])
    expect(HOME_HERO_CSS).not.toContain('@keyframes eahHeroIn')
    expect(HOME_HERO_CSS).toMatch(
      /@media \(prefers-reduced-motion: no-preference\)\s*\{\s*\.content\s*\{\s*animation: eah-hero-arrive 280ms var\(--ease-out\) both;/,
    )

    const keyframesStart = HOME_HERO_CSS.indexOf('@keyframes eah-hero-arrive')
    const keyframesEnd = HOME_HERO_CSS.indexOf('}', HOME_HERO_CSS.indexOf('to {', keyframesStart))
    const keyframes = HOME_HERO_CSS.slice(keyframesStart, keyframesEnd + 1)

    expect(keyframesStart).toBeGreaterThanOrEqual(0)
    expect(keyframes).toMatch(/from \{\s*opacity: 0;\s*transform: translateY\(8px\);/)
    expect(keyframes).toMatch(/to \{\s*opacity: 1;\s*transform: translateY\(0\);/)
    expect(keyframes).not.toMatch(/\b(width|height|top|left|filter|box-shadow|backdrop-filter)\s*:/)
    expect(HOME_HERO_CSS).toContain('margin: 30px 0 30px;')
  })

  it('does not hide or animate the shared route root', () => {
    expect(GLOBAL_MOTION_CSS).not.toContain('.eah-route-motion')
    expect(GLOBAL_MOTION_CSS).not.toContain('eah-route-enter')
  })

  it('keeps optional content entrances visible without opacity fades', () => {
    const start = MOTION_CSS.indexOf('@keyframes eah-motion-enter-y')
    const end = MOTION_CSS.indexOf('/* The mobile dock', start)
    const keyframes = MOTION_CSS.slice(start, end)

    expect(start).toBeGreaterThanOrEqual(0)
    expect(keyframes).toContain('transform: translate3d(0, 6px, 0)')
    expect(keyframes).not.toMatch(/\bopacity\s*:/)
    expect(MOTION_CSS).toContain(
      'animation: eah-motion-enter-y 220ms var(--eah-motion-ease) both',
    )
  })

  it('keeps the full stagger sequence at or below the Sacred 400ms limit', () => {
    const durations = [...MOTION_CSS.matchAll(/animation: eah-motion-enter-y (\d+)ms/g)].map(
      (match) => {
        const value = match[1]
        if (value === undefined) throw new Error('Motion duration capture is missing.')
        return Number(value)
      },
    )
    const delays = [...MOTION_CSS.matchAll(/animation-delay: (\d+)ms/g)].map((match) => {
      const value = match[1]
      if (value === undefined) throw new Error('Motion delay capture is missing.')
      return Number(value)
    })

    expect(durations.length).toBeGreaterThan(0)
    expect(delays.length).toBe(6)
    expect(Math.max(...durations) + Math.max(...delays)).toBeLessThanOrEqual(400)
  })

  it('disables optional motion primitives when reduced motion is requested', () => {
    const reducedStart = MOTION_CSS.lastIndexOf('@media (prefers-reduced-motion: reduce)')
    const reduced = MOTION_CSS.slice(reducedStart)

    expect(reducedStart).toBeGreaterThanOrEqual(0)
    expect(reduced).toContain('.eah-motion-enter')
    expect(reduced).toContain('.eah-motion-stagger > *')
    expect(reduced).toContain('animation: none !important')
    expect(reduced).toContain('transition: none !important')
  })

  it('uses the dock as the only AI launcher wherever the mobile dock is visible', () => {
    expect(MOBILE_NAV_CSS).toContain('.assistantItem')
    expect(AI_WIDGET_CSS).toMatch(
      /@media \(max-width: 768px\)\s*\{\s*\.fab\s*\{\s*display:\s*none;/,
    )
  })

  it('keeps the fixed mobile dock visible during its short entrance and supports reduced motion', () => {
    expect(MOBILE_NAV_CSS).toContain('animation: eah-dock-enter 240ms var(--eah-motion-ease) both')

    const dockStart = MOTION_CSS.indexOf('@keyframes eah-dock-enter')
    const dockEnd = MOTION_CSS.indexOf('/* Lightweight defaults', dockStart)
    const dockKeyframes = MOTION_CSS.slice(dockStart, dockEnd)
    expect(dockKeyframes).not.toMatch(/\bopacity\s*:/)

    const reducedStart = MOBILE_NAV_CSS.lastIndexOf('@media (prefers-reduced-motion: reduce)')
    const reduced = MOBILE_NAV_CSS.slice(reducedStart)
    expect(reduced).toContain('.nav')
    expect(reduced).toContain('animation: none')
  })
  it('keeps all application CSS transitions property-scoped', () => {
    const findings = APPLICATION_CSS_FILES.flatMap((path) => {
      const css = readFileSync(path, 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '')
      return /transition\s*:\s*all\b[^;]*;/i.test(css) ? [path] : []
    })

    expect(findings).toEqual([])
  })

  it('rejects looping or overlong CSS animations across app and components', () => {
    const findings: string[] = []

    for (const path of APPLICATION_CSS_FILES) {
      const css = readFileSync(path, 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '')
      for (const match of css.matchAll(/animation\s*:\s*([^;{}]+);/gi)) {
        const declaration = match[1]?.trim()
        if (!declaration) continue
        if (/\binfinite\b/i.test(declaration)) {
          findings.push(`${path}: infinite animation — ${declaration}`)
          continue
        }

        if (declaration === 'none') continue
        const duration = declaration.match(/(?:^|\s)(\d*\.?\d+)(ms|s)(?=\s|$)/i)
        const amount = duration?.[1]
        const unit = duration?.[2]
        if (!amount || !unit) continue

        const value = Number(amount) * (unit.toLowerCase() === 's' ? 1000 : 1)
        if (value > 400) findings.push(`${path}: ${value}ms animation — ${declaration}`)
      }
    }

    expect(findings).toEqual([])
  })

  it('keeps workspace loading and decorative support visuals free of long motion', () => {
    expect(WORKSPACE_LOADING_CSS).not.toMatch(/animation\s*:/i)
    expect(WORKSPACE_LOADING_CSS).not.toContain('.skeleton::after')
    expect(PALESTINE_SUPPORT_CSS).not.toContain('heartPulse')
  })

  it('keeps touch-first cards free of sticky hover transforms', () => {
    const touchFiles = [
      'offers-strip.module.css',
      'featured-bento.module.css',
      'plan-card.module.css',
      'business-tabs.module.css',
      'help/help.module.css',
      'contact/contact.module.css',
      'about-free-app.module.css',
      'row-carousel.module.css',
    ]
    const missing = touchFiles.filter((file) => {
      const path = file.includes('/')
        ? join(__dirname, '..', 'app', file)
        : join(__dirname, '..', 'components', file)
      return !readFileSync(path, 'utf-8').includes('@media (hover: none) and (pointer: coarse)')
    })

    expect(missing).toEqual([])
  })

})
