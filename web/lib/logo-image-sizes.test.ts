import { readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const COMPONENT_PATH = join(__dirname, '..', 'components', 'logo.tsx')
const COMPONENT_CSS_PATH = join(__dirname, '..', 'components', 'logo.module.css')
const HOME_BRAND_PATH = join(__dirname, '..', 'components', 'hero-brand.tsx')
const HOME_BRAND_CSS_PATH = join(__dirname, '..', 'components', 'hero-brand.module.css')
const WORDMARK_PATH = join(__dirname, '..', 'public', 'eah-word.webp')
const LAMP_PATH = join(__dirname, '..', 'public', 'eah-crown.webp')
const MANIFEST_PATH = join(__dirname, '..', 'app', 'manifest.ts')
const LAYOUT_PATH = join(__dirname, '..', 'app', 'layout.tsx')

describe('EAH original lamp-and-smoke brand identity', () => {
  const component = readFileSync(COMPONENT_PATH, 'utf-8')
  const css = readFileSync(COMPONENT_CSS_PATH, 'utf-8')

  it('uses the original transparent source images in the shared logo component', () => {
    expect(component).toContain('src="/eah-word.webp"')
    expect(component).toContain('src="/eah-crown.webp"')
    expect(component).not.toContain('<svg')
    expect(component).toContain('width={640}')
    expect(component).toContain('height={458}')
    expect(statSync(WORDMARK_PATH).size).toBeGreaterThan(30_000)
    expect(statSync(LAMP_PATH).size).toBeGreaterThan(20_000)
  })

  it('starts with the lantern and reveals the smoke wordmark on hover, focus or touch', () => {
    expect(css).toContain('clip-path: circle(0% at 67% 68%)')
    expect(css).toContain('clip-path: circle(145% at 67% 68%)')
    expect(css).toContain("data-active='true'")
    expect(css).toContain(':focus-visible')
    expect(component).toContain('onPointerDown: handlePointerDown')
  })

  it('respects reduced motion and keeps the reveal bounded to interaction', () => {
    expect(css).toContain('@media (prefers-reduced-motion: reduce)')
    expect(css).toContain('transition: none')
    expect(css).not.toContain('animation: ')
  })

  it('uses a single brand lockup in the homepage hero without engraving the headline on the lamp', () => {
    const homeBrand = readFileSync(HOME_BRAND_PATH, 'utf-8')
    const homeBrandCss = readFileSync(HOME_BRAND_CSS_PATH, 'utf-8')
    expect(homeBrand).toContain("import Logo from './logo'")
    expect(homeBrand).toContain('<Logo size="lg" variant="full"')
    expect(homeBrand).toContain('اللي نفسك فيه؟')
    expect(homeBrand).not.toContain('line1')
    expect(homeBrand).not.toContain('line2')
    expect(homeBrandCss).not.toContain('engraved')
  })

  it('uses the current icon asset for browser metadata and the PWA manifest', () => {
    const manifest = readFileSync(MANIFEST_PATH, 'utf-8')
    const layout = readFileSync(LAYOUT_PATH, 'utf-8')
    expect(manifest).toContain("src: '/icon-256.png'")
    expect(manifest).not.toContain('/eah-mark.svg')
    expect(layout).toContain("url: '/icon-256.png'")
    expect(layout).toContain("url: '/apple-icon.png'")
    expect(layout).not.toContain('/eah-mark.svg')
  })
})
