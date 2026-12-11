import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const GLOBAL_MOTION_CSS = readFileSync(join(__dirname, '..', 'app', 'globals.css'), 'utf-8')
const MOBILE_NAV_CSS = readFileSync(
  join(__dirname, '..', 'components', 'mobile-app-navigation.module.css'),
  'utf-8',
)
const AI_WIDGET_CSS = readFileSync(
  join(__dirname, '..', 'components', 'ai-widget.module.css'),
  'utf-8',
)

const MOTION_START = GLOBAL_MOTION_CSS.indexOf('EAH — Unified Motion System')
const MOTION_CSS = GLOBAL_MOTION_CSS.slice(MOTION_START)

describe('performance — motion and first paint contract', () => {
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
      (match) => Number(match[1]),
    )
    const delays = [...MOTION_CSS.matchAll(/animation-delay: (\d+)ms/g)].map((match) =>
      Number(match[1]),
    )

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
})
