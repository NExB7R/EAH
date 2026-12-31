import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const PAGE = readFileSync(join(__dirname, 'moderation/page.tsx'), 'utf-8')
const FRAUD_VIEW = readFileSync(join(__dirname, 'moderation/fraud-view.tsx'), 'utf-8')
const CSS = readFileSync(join(__dirname, 'moderation/moderation-motion.module.css'), 'utf-8')

describe('admin moderation cinematic motion contract', () => {
  it('keeps review, report and fraud scenes attached to their existing route branches', () => {
    for (const scene of [
      'moderation-identity',
      'moderation-tabs',
      'moderation-filters',
      'moderation-review-queue',
      'moderation-report-queue',
      'moderation-fraud-overview',
    ]) {
      expect(PAGE).toContain('data-eah-scene="' + scene + '"')
    }
  })

  it('gives fraud signals their own semantic scene identities', () => {
    for (const scene of [
      'moderation-fraud-metrics',
      'moderation-flagged-reviews',
      'moderation-flagged-users',
      'moderation-shared-ips',
      'moderation-trust-events',
    ]) {
      expect(FRAUD_VIEW).toContain('data-eah-scene="' + scene + '"')
    }
  })

  it('uses distinct, lightweight choreography without animating individual review cards', () => {
    for (const keyframe of [
      'moderation-identity-enter',
      'moderation-tabs-trace',
      'moderation-filters-mark',
      'moderation-review-rail',
      'moderation-reports-draw',
      'moderation-fraud-overview',
      'moderation-metrics-line',
      'moderation-flagged-review-rail',
      'moderation-flagged-user-line',
      'moderation-shared-ip-line',
      'moderation-trust-events-rail',
    ]) {
      expect(CSS).toContain('@keyframes ' + keyframe)
    }
    expect(CSS).not.toMatch(/\.card\s*\{[^}]*animation:/)
    expect(CSS).not.toMatch(/\.approve\s*\{[^}]*animation:/)
    expect(CSS).not.toMatch(/\.reject\s*\{[^}]*animation:/)
  })

  it('uses scroll timelines progressively and respects reduced motion', () => {
    expect(CSS).toContain('@supports (animation-timeline: view())')
    expect(CSS).toContain('animation-timeline: view();')
    expect(CSS).toContain('@media (prefers-reduced-motion: reduce)')
    expect(CSS).not.toMatch(/opacity:\s*0\s*;/)
  })

  it('keeps every motion duration within the 400ms EAH ceiling', () => {
    const durations = [...CSS.matchAll(/animation(?:-duration)?:\s*[^;]*?(\d+)ms/g)].map(
      (match) => Number(match[1]),
    )

    expect(durations.length).toBeGreaterThan(0)
    expect(durations.every((duration) => duration <= 400)).toBe(true)
  })
})
