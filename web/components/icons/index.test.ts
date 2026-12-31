import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const ICONS_PATH = join(__dirname, 'index.tsx')

describe('shared EAH icon language', () => {
  const source = readFileSync(ICONS_PATH, 'utf-8')

  it('uses one optical stroke weight and rounded geometry', () => {
    expect(source).toContain('strokeWidth: 1.9')
    expect(source).toContain("strokeLinecap: 'round'")
    expect(source).toContain("strokeLinejoin: 'round'")
    expect(source).not.toMatch(/strokeWidth="(?:2|2\.2|1\.8)"/)
  })

  it('marks decorative vectors as hidden from assistive technology', () => {
    expect(source).toContain("'aria-hidden': true")
    expect(source).toContain("focusable: 'false'")
    expect(source).toContain('aria-hidden="true" focusable="false"')
  })

  it('has dedicated social destination glyphs', () => {
    expect(source).toContain('export function InstagramIcon')
    expect(source).toContain('export function TikTokIcon')
    expect(source).toContain('export function XIcon')
  })
})
