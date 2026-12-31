import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const FAVORITES = readFileSync(join(__dirname, 'favorites/page.tsx'), 'utf-8')
const FOLLOWING = readFileSync(join(__dirname, 'following/page.tsx'), 'utf-8')
const NOTIFICATIONS = readFileSync(join(__dirname, 'notifications/page.tsx'), 'utf-8')
const CSS = readFileSync(join(__dirname, 'engagement-motion.module.css'), 'utf-8')

describe('account engagement scene motion contract', () => {
  it('gives saved and followed activity collections distinct scene identities', () => {
    expect(FAVORITES).toContain('data-eah-scene="favorites-identity"')
    expect(FAVORITES).toContain('data-eah-scene="favorites-collection"')
    expect(FAVORITES).toContain('data-eah-scene="favorites-empty"')
    expect(FOLLOWING).toContain('data-eah-scene="following-identity"')
    expect(FOLLOWING).toContain('data-eah-scene="following-collection"')
    expect(FOLLOWING).toContain('data-eah-scene="following-empty"')
  })

  it('separates notification identity, push preference, empty and message queue scenes', () => {
    for (const scene of [
      'notifications-identity',
      'notifications-preferences',
      'notifications-empty',
      'notifications-queue',
    ]) {
      expect(NOTIFICATIONS).toContain('data-eah-scene="' + scene + '"')
    }
  })

  it('does not transform notification/business cards or collection list containers', () => {
    expect(CSS).not.toMatch(/\.card\s*\{[^}]*animation:/)
    expect(CSS).not.toMatch(/\.notificationQueueScene\s*\{[^}]*transform:/)
    expect(CSS).not.toMatch(/\.favoritesCollectionScene\s*\{[^}]*transform:/)
    expect(CSS).not.toMatch(/\.followingCollectionScene\s*\{[^}]*transform:/)
  })

  it('uses progressive motion, static-first fallback and reduced-motion support', () => {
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
