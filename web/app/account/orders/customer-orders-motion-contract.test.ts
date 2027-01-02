import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const PAGE = readFileSync(join(__dirname, 'page.tsx'), 'utf-8')
const LIST = readFileSync(join(__dirname, 'orders-list.tsx'), 'utf-8')
const CSS = readFileSync(join(__dirname, 'orders-motion.module.css'), 'utf-8')

describe('customer orders scene motion contract', () => {
  it('keeps identity and workspace scenes attached to the authenticated orders page', () => {
    expect(PAGE).toContain('data-eah-scene="customer-orders-identity"')
    expect(PAGE).toContain('data-eah-scene="customer-orders-workspace"')
  })

  it('separates search, filters, empty results and order queue', () => {
    for (const scene of [
      'customer-orders-search',
      'customer-orders-filters',
      'customer-orders-empty',
      'customer-orders-queue',
    ]) {
      expect(LIST).toContain('data-eah-scene="' + scene + '"')
    }
  })

  it('does not animate order cards or transform the order queue containing the feedback dialog', () => {
    expect(CSS).not.toMatch(/\.row\s*\{[^}]*animation:/)
    expect(CSS).not.toMatch(/\.orderQueueScene\s*\{[^}]*transform:/)
    expect(CSS).toContain('.orderQueueScene::before')
  })

  it('uses progressive scene motion with reduced-motion and static-first support', () => {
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
