import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const PAGE = readFileSync(join(__dirname, '../app/businesses/[slug]/page.tsx'), 'utf-8')
const CSS = readFileSync(join(__dirname, '../app/businesses/[slug]/business.module.css'), 'utf-8')

describe('business detail cinematic motion contract', () => {
  it('gives the major activity-detail regions distinct scene identities', () => {
    expect(PAGE).toContain('data-eah-scene="identity"')
    expect(PAGE).toContain('data-eah-scene="quick-actions"')
    expect(PAGE).toContain('data-eah-scene="activity-details"')
    expect(PAGE).toContain('data-eah-scene="similar"')
  })

  it('uses progressive scroll choreography with a static-first fallback', () => {
    expect(CSS).toContain('@supports (animation-timeline: view())')
    expect(CSS).toContain('@media (prefers-reduced-motion: reduce)')
    expect(CSS).toContain('.identityScene {')
    expect(CSS).not.toMatch(/\.similarGrid\s*>/)
  })

  it('keeps every scene animation within the 400ms EAH motion ceiling', () => {
    const durations = [...CSS.matchAll(/animation(?:-duration)?:\s*[^;]*?(\d+)ms/g)].map(
      (match) => Number(match[1]),
    )

    expect(durations.length).toBeGreaterThan(0)
    expect(durations.every((duration) => duration <= 400)).toBe(true)
  })

  it('does not transform ancestors of fixed modals in action and detail scenes', () => {
    expect(CSS).toMatch(/\.quickActionsScene\s*\{[^}]*animation-name:\s*activity-actions-arrive;/)
    expect(CSS).toMatch(/\.detailsScene\s*\{[^}]*animation-name:\s*activity-details-arrive;/)
    expect(CSS).toMatch(/@keyframes activity-actions-arrive\s*\{[^}]*opacity:/)
    expect(CSS).toMatch(/@keyframes activity-details-arrive\s*\{[^}]*opacity:/)
    expect(CSS).not.toMatch(/@keyframes activity-actions-arrive\s*\{[^}]*transform:/)
    expect(CSS).not.toMatch(/@keyframes activity-details-arrive\s*\{[^}]*transform:/)
  })

  it('keeps the fixed-modal ancestors static under reduced motion', () => {
    expect(CSS).toContain('@media (prefers-reduced-motion: reduce)')
    expect(CSS).toContain('.quickActionsScene::before')
    expect(CSS).toContain('.detailsScene::before')
  })

  it('does not hide activity content before a scene enters view', () => {
    expect(CSS).not.toMatch(/opacity:\s*0\s*;/)
  })
})
