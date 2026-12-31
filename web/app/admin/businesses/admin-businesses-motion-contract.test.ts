import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const PAGE = readFileSync(join(__dirname, 'page.tsx'), 'utf-8')
const CSS = readFileSync(join(__dirname, 'businesses-motion.module.css'), 'utf-8')

describe('admin business operations motion contract', () => {
  it('keeps the management stages in the existing page order', () => {
    const scenes = [
      'admin-business-identity',
      'admin-business-stats',
      'admin-business-actions',
      'admin-business-status-tabs',
      'admin-business-filters',
      'admin-business-empty',
      'admin-business-queue',
      'admin-business-pagination',
    ]
    for (const scene of scenes) expect(PAGE).toContain('data-eah-scene="' + scene + '"')
    const positions = scenes.map((scene) => PAGE.indexOf('data-eah-scene="' + scene + '"'))
    expect(positions).toEqual([...positions].sort((a, b) => a - b))
  })

  it('uses separate scene choreography without animating business rows', () => {
    for (const name of [
      'admin-business-identity',
      'admin-business-stats',
      'admin-business-actions',
      'admin-business-tabs',
      'admin-business-filters',
      'admin-business-empty',
      'admin-business-queue',
      'admin-business-pagination',
    ]) {
      expect(CSS).toContain(name)
    }
    expect(CSS).not.toMatch(/\.card\s*\{[^}]*animation:/)
    expect(CSS).not.toMatch(/\.queueScene\s*\{[^}]*transform:/)
  })

  it('keeps queue actions/forms static and provides reduced-motion fallback', () => {
    expect(CSS).toContain('@supports (animation-timeline: view())')
    expect(CSS).toContain('@media (prefers-reduced-motion: reduce)')
    expect(CSS).not.toMatch(/opacity:\s*0\s*;/)
    const durations = [...CSS.matchAll(/animation:\s*[^;]*?(\d+)ms/g)].map((match) =>
      Number(match[1]),
    )
    expect(durations.length).toBeGreaterThan(0)
    expect(durations.every((duration) => duration <= 400)).toBe(true)
  })
})
