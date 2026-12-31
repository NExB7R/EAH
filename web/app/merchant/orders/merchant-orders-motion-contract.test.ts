import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const PAGE = readFileSync(join(__dirname, 'page.tsx'), 'utf-8')
const LIST = readFileSync(join(__dirname, 'order-list.tsx'), 'utf-8')
const CSS = readFileSync(join(__dirname, 'orders-motion.module.css'), 'utf-8')

describe('merchant orders scene motion contract', () => {
  it('attaches identity and disabled-order-receiving scenes to the page shell', () => {
    expect(PAGE).toContain('data-eah-scene="merchant-orders-identity"')
    expect(PAGE).toContain('data-eah-scene="merchant-orders-disabled"')
    expect(PAGE).toContain('data-eah-scene="merchant-order-workspace"')
  })

  it('separates search, filters, count, empty state and order queue scenes', () => {
    for (const scene of [
      'merchant-orders-search',
      'merchant-orders-filters',
      'merchant-orders-count',
      'merchant-orders-empty',
      'merchant-orders-queue',
    ]) {
      expect(LIST).toContain('data-eah-scene="' + scene + '"')
    }
  })

  it('keeps order rows and their live actions free of scene transforms', () => {
    expect(CSS).not.toMatch(/\.row\s*\{[^}]*animation:/)
    expect(CSS).not.toMatch(/\.primaryAction\s*\{[^}]*animation:/)
    expect(CSS).not.toMatch(/\.orderQueueScene\s*\{[^}]*transform:/)
    expect(CSS).toContain('.orderQueueScene::before')
  })

  it('uses progressive timelines and reduced-motion support within the duration ceiling', () => {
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
