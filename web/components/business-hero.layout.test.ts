import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const HERO_CSS = readFileSync(join(__dirname, 'business-hero.module.css'), 'utf-8')

describe('business detail hero layout contract', () => {
  it('keeps a stable editorial cover ratio across desktop and mobile', () => {
    expect(HERO_CSS).toMatch(
      /\.cover\s*\{[^}]*max-height:\s*280px;[^}]*aspect-ratio:\s*16\s*\/\s*5;/,
    )
    expect(HERO_CSS).toMatch(
      /@media \(max-width: 640px\)[\s\S]*?\.cover\s*\{[^}]*min-height:\s*140px;[^}]*max-height:\s*210px;[^}]*aspect-ratio:\s*16\s*\/\s*9;/,
    )
  })

  it('preserves a readable identity column down to narrow mobile widths', () => {
    expect(HERO_CSS).toMatch(
      /@media \(max-width: 640px\)[\s\S]*?\.body\s*\{[^}]*grid-template-columns:\s*76px minmax\(0, 1fr\);/,
    )
    expect(HERO_CSS).toMatch(
      /@media \(max-width: 390px\)[\s\S]*?\.body\s*\{[^}]*grid-template-columns:\s*60px minmax\(0, 1fr\);/,
    )
    expect(HERO_CSS).toContain('overflow-wrap: anywhere;')
  })

  it('keeps the activity hook text-led and leaves motion optional', () => {
    expect(HERO_CSS).toMatch(
      /\.hook\s*\{[^}]*border-inline-start:\s*2px solid var\(--gold-line\);/,
    )
    expect(HERO_CSS).toContain('@media (prefers-reduced-motion: reduce)')
    expect(HERO_CSS).not.toMatch(/animation\s*:/i)
  })
})
