import { readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const COMPONENT_PATH = join(__dirname, '..', 'components', 'logo.tsx')
const COMPONENT_CSS_PATH = join(__dirname, '..', 'components', 'logo.module.css')
const HOME_BRAND_PATH = join(__dirname, '..', 'components', 'hero-brand.tsx')
const HOME_BRAND_CSS_PATH = join(__dirname, '..', 'components', 'hero-brand.module.css')
const ICON_LIBRARY_PATH = join(__dirname, '..', 'components', 'icons', 'index.tsx')
const WORDMARK_PATH = join(__dirname, '..', 'public', 'eah-word.webp')
const LAMP_PATH = join(__dirname, '..', 'public', 'eah-crown.webp')
const APP_ICON_PATH = join(__dirname, '..', 'public', 'icon-512.png')
const APP_ROUTE_ICON_PATH = join(__dirname, '..', 'app', 'icon.png')
const APPLE_ICON_PATH = join(__dirname, '..', 'app', 'apple-icon.png')
const FAVICON_PATH = join(__dirname, '..', 'app', 'favicon.ico')
const MANIFEST_PATH = join(__dirname, '..', 'app', 'manifest.ts')
const LAYOUT_PATH = join(__dirname, '..', 'app', 'layout.tsx')
const OG_IMAGE_PATH = join(__dirname, '..', 'app', 'opengraph-image.tsx')
const HOME_METADATA_PATH = join(__dirname, '..', 'app', 'home-metadata.ts')

describe('EAH shared lamp-and-smoke identity', () => {
  const component = readFileSync(COMPONENT_PATH, 'utf-8')
  const css = readFileSync(COMPONENT_CSS_PATH, 'utf-8')

  it('uses the original transparent wordmark and lantern in full and compact variants', () => {
    expect(component).toContain('src="/eah-word.webp"')
    expect(component).toContain('src="/eah-crown.webp"')
    expect(component).toContain('isWordmark')
    expect(component).not.toContain('<svg')
    expect(statSync(WORDMARK_PATH).size).toBeGreaterThan(30_000)
    expect(statSync(LAMP_PATH).size).toBeGreaterThan(20_000)
  })

  it('reveals smoke with composited opacity and transform transitions', () => {
    expect(css).toContain('opacity: 0')
    expect(css).toContain('opacity: 1')
    expect(css).toContain('transform: translate3d')
    expect(css).not.toContain('clip-path:')
    expect(css).toContain("data-active='true'")
    expect(css).toContain(':focus-visible')
  })

  it('respects reduced-motion preferences and displays a complete static wordmark', () => {
    expect(css).toContain('@media (prefers-reduced-motion: reduce)')
    expect(css).toContain('transition: none')
    expect(css).toContain('opacity: 1')
  })

  it('keeps the homepage lockup singular and uses the shared logo component', () => {
    const hero = readFileSync(HOME_BRAND_PATH, 'utf-8')
    const heroCss = readFileSync(HOME_BRAND_CSS_PATH, 'utf-8')
    expect(hero).toContain('<Logo size="lg" variant="full"')
    expect(hero).toContain('اللي نفسك فيه؟')
    expect(hero).not.toContain('line1')
    expect(hero).not.toContain('line2')
    expect(heroCss).not.toContain('engraved')
  })

  it('uses one rounded SVG outline language for all interface icons', () => {
    const icons = readFileSync(ICON_LIBRARY_PATH, 'utf-8')
    expect(icons).toContain('strokeWidth: 1.9')
    expect(icons).toContain("strokeLinecap: 'round'")
    expect(icons).toContain("strokeLinejoin: 'round'")
    expect(icons).toContain("focusable: 'false'")
    expect(icons).not.toMatch(/strokeWidth="(?:2|2\.2|1\.8)"/)
  })

  it('ships a valid official lamp icon for browser tabs, installed apps and Apple devices', () => {
    for (const path of [APP_ICON_PATH, APP_ROUTE_ICON_PATH, APPLE_ICON_PATH, FAVICON_PATH]) {
      expect(statSync(path).size).toBeGreaterThan(1_000)
    }
    const layout = readFileSync(LAYOUT_PATH, 'utf-8')
    const manifest = readFileSync(MANIFEST_PATH, 'utf-8')
    expect(layout).toContain("url: '/icon-192.png'")
    expect(layout).toContain("url: '/icon-512.png'")
    expect(layout).toContain("apple: [{ url: '/icon-192.png'")
    expect(manifest).toContain("src: '/icon-192.png'")
    expect(manifest).toContain("src: '/icon-512.png'")
    expect(manifest).toContain("purpose: 'any'")
  })

  it('uses the same full smoke artwork in social cards and the square app mark in structured data', () => {
    const og = readFileSync(OG_IMAGE_PATH, 'utf-8')
    const metadata = readFileSync(HOME_METADATA_PATH, 'utf-8')
    expect(og).toContain("public/eah-word.webp")
    expect(og).toContain('data:image/webp;base64')
    expect(metadata).toContain('${SITE_URL}/icon-256.png')
  })
})
