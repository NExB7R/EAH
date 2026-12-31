import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const PAGE = readFileSync(join(__dirname, 'page.tsx'), 'utf-8')
const LIST = readFileSync(join(__dirname, 'offer-list.tsx'), 'utf-8')
const FORM = readFileSync(join(__dirname, 'offer-form.tsx'), 'utf-8')
const CSS = readFileSync(join(__dirname, 'offers-motion.module.css'), 'utf-8')

describe('merchant offer management motion contract', () => {
  it('keeps page identity, plan gate, composer, and real empty state distinct', () => {
    for (const scene of [
      'offers-identity',
      'offers-composer',
      'offers-plan-gate',
      'offers-empty',
      'offers-collection',
    ]) {
      expect(PAGE).toContain('data-eah-scene="' + scene + '"')
    }
  })

  it('separates stats, search, filters, feedback, results and queue scenes', () => {
    for (const scene of [
      'offers-stats',
      'offers-search',
      'offers-filters',
      'offers-action-feedback',
      'offers-count',
      'offers-filtered-empty',
      'offers-results',
    ]) {
      expect(LIST).toContain('data-eah-scene="' + scene + '"')
    }
  })

  it('keeps create form controls and offer cards/actions free from animation transforms', () => {
    expect(FORM).toContain('data-eah-scene="offer-create-form"')
    expect(CSS).not.toMatch(/\.card\s*\{[^}]*animation:/)
    expect(CSS).not.toMatch(/\.offerQueueScene\s*\{[^}]*transform:/)
    expect(CSS).not.toMatch(/\.composerFormScene\s*\{[^}]*transform:/)
    expect(CSS).toContain('.offerQueueScene::before')
  })

  it('uses progressive, static-first motion and honors reduced-motion', () => {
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
