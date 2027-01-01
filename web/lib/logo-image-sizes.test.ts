import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const LOGO_PATH = join(__dirname, '..', 'components', 'logo.tsx')

describe('a11y/perf — EAH brand image sizing', () => {
  const src = readFileSync(LOGO_PATH, 'utf-8')

  it('uses the full logo and the standalone lamp as separate assets', () => {
    expect(src).toContain("'/eah-word.webp'")
    expect(src).toContain("'/eah-crown.webp'")
  })

  it('provides responsive sizes for the shared logo image', () => {
    expect(src).toMatch(/sizes=\{/)
    expect(src).toContain('max-width: 640px')
  })
})
