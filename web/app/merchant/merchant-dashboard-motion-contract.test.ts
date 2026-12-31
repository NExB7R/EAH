import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const PAGE = readFileSync(join(__dirname, 'page.tsx'), 'utf-8')
const CSS = readFileSync(join(__dirname, 'merchant-motion.module.css'), 'utf-8')

describe('merchant dashboard cinematic motion contract', () => {
  it('names the operational scenes in their reading order', () => {
    const scenes = [
      'merchant-identity',
      'merchant-alerts',
      'merchant-order-flow',
      'merchant-performance',
      'merchant-shortcuts',
    ]

    const positions = scenes.map((scene) => PAGE.indexOf('data-eah-scene="' + scene + '"'))

    expect(positions.every((position) => position >= 0)).toBe(true)
    expect(positions).toEqual([...positions].sort((a, b) => a - b))
  })

  it('uses distinct scene choreography rather than a repeated card reveal', () => {
    expect(CSS).toContain('@keyframes merchant-identity-enter')
    expect(CSS).toContain('@keyframes merchant-alert-trace')
    expect(CSS).toContain('@keyframes merchant-order-flow-rise')
    expect(CSS).toContain('@keyframes merchant-performance-spine')
    expect(CSS).toContain('@keyframes merchant-shortcuts-drift')
    expect(CSS).not.toMatch(/\.quickCard\s*\{[^}]*animation:/)
    expect(CSS).not.toMatch(/\.alert\s*\{[^}]*animation:/)
  })

  it('keeps scroll timelines progressive with a static-first fallback', () => {
    expect(CSS).toContain('@supports (animation-timeline: view())')
    expect(CSS).toContain('animation-timeline: view();')
    expect(CSS).toContain('@media (prefers-reduced-motion: reduce)')
    expect(CSS).not.toMatch(/opacity:\s*0\s*;/)
  })

  it('keeps all scene timings within the 400ms EAH ceiling', () => {
    const durations = [...CSS.matchAll(/animation(?:-duration)?:\s*[^;]*?(\d+)ms/g)].map(
      (match) => Number(match[1]),
    )

    expect(durations.length).toBeGreaterThan(0)
    expect(durations.every((duration) => duration <= 400)).toBe(true)
  })

  it('does not add scroll listeners or runtime animation dependencies', () => {
    expect(PAGE).not.toMatch(/addEventListener\(['"]scroll/)
    expect(PAGE).not.toMatch(/requestAnimationFrame/)
  })
})
