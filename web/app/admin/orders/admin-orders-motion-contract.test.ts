import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const PAGE = readFileSync(join(__dirname, 'page.tsx'), 'utf-8')
const LIST = readFileSync(join(__dirname, 'orders-list.tsx'), 'utf-8')
const CSS = readFileSync(join(__dirname, 'orders-motion.module.css'), 'utf-8')

describe('admin orders scene motion contract', () => {
  it('keeps the page identity and status overview in the intended order', () => {
    expect(PAGE).toContain('data-eah-scene="admin-orders-identity"')
    expect(PAGE).toContain('data-eah-scene="admin-orders-stats"')
    expect(PAGE.indexOf('admin-orders-identity')).toBeLessThan(PAGE.indexOf('admin-orders-stats'))
  })

  it('separates search, filters, result count, queue and true inventory empty state', () => {
    for (const scene of [
      'admin-orders-no-inventory',
      'admin-orders-search',
      'admin-orders-filters',
      'admin-orders-count',
      'admin-orders-results',
    ]) {
      expect(LIST).toContain('data-eah-scene="' + scene + '"')
    }
  })

  it('does not animate order cards or the results container that owns action panels', () => {
    expect(CSS).not.toMatch(/\.card\s*\{[^}]*animation:/)
    expect(CSS).not.toMatch(/\.queueScene\s*\{[^}]*transform:/)
    expect(CSS).toContain('.queueScene::before')
  })

  it('uses progressive scroll scenes with static-first and reduced-motion support', () => {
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
