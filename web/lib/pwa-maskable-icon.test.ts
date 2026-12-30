import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const MANIFEST_PATH = join(__dirname, '..', 'app', 'manifest.ts')
const MASKABLE_ICON_PATH = join(__dirname, '..', 'public', 'icon-512-maskable.svg')
const STANDARD_ICON_PATH = join(__dirname, '..', 'public', 'icon-512.png')

describe('EAH PWA maskable icon contract', () => {
  const manifest = readFileSync(MANIFEST_PATH, 'utf-8')
  const maskableIcon = readFileSync(MASKABLE_ICON_PATH, 'utf-8')
  const standardIconBase64 = readFileSync(STANDARD_ICON_PATH).toString('base64')

  it('keeps the standard app icon separate from the maskable variant', () => {
    expect(manifest).toContain("src: '/icon-512.png'")
    expect(manifest).toContain("src: '/icon-512-maskable.svg'")
    expect(manifest).toContain("type: 'image/svg+xml'")
    expect(manifest).toContain("purpose: 'maskable'")
    expect(manifest).toContain("purpose: 'any'")
  })

  it('keeps the original artwork inside the maskable safe-zone canvas', () => {
    expect(maskableIcon).toContain('width="512" height="512" viewBox="0 0 512 512"')
    expect(maskableIcon).toContain('<rect width="512" height="512" fill="#07020D"')
    expect(maskableIcon).toContain(
      'x="38.4" y="38.4" width="435.2" height="435.2"',
    )
    const embeddedPng = maskableIcon
      .split('href="data:image/png;base64,')[1]
      ?.split('"')[0]
    expect(embeddedPng).toBe(standardIconBase64)
    expect(maskableIcon).not.toContain('xlink:href')
  })
})
