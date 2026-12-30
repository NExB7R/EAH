import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const LOGO_PATH = join(__dirname, '..', 'components', 'logo.tsx')

describe('a11y/perf — EAH brand image sizing', () => {
  const src = readFileSync(LOGO_PATH, 'utf-8')

  it('uses the full logo and the standalone lamp as separate assets', () => {
    expect(src).toContain("'/eah-word.webp'")
    expect(src).toContain("'/eah-crown.webp'")
    expect(src).toContain("'/icon-256.png'")
    expect(src).toContain('const isIcon = isCompact || isMark')
  })

  it('provides the new app icon for standard and maskable PWA use', () => {
    const manifest = readFileSync(join(__dirname, '..', 'app', 'manifest.ts'), 'utf-8')
    expect(manifest).toContain("src: '/icon-256.png'")
    expect(manifest).toContain("purpose: 'maskable'")
    expect(manifest).toContain("purpose: 'any'")
  })

  it('provides responsive sizes for the shared logo image', () => {
    expect(src).toMatch(/sizes=\{/)
    expect(src).toContain('max-width: 640px')
  })
})
