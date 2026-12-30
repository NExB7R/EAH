import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const COMPONENT_PATH = join(__dirname, '..', 'components', 'logo.tsx')
const COMPONENT_CSS_PATH = join(__dirname, '..', 'components', 'logo.module.css')
const HOME_BRAND_PATH = join(__dirname, '..', 'components', 'hero-brand.tsx')
const MARK_PATH = join(__dirname, '..', 'public', 'eah-mark.svg')
const MANIFEST_PATH = join(__dirname, '..', 'app', 'manifest.ts')
const LAYOUT_PATH = join(__dirname, '..', 'app', 'layout.tsx')

describe('EAH vector brand identity', () => {
  const component = readFileSync(COMPONENT_PATH, 'utf-8')
  const css = readFileSync(COMPONENT_CSS_PATH, 'utf-8')

  it('draws the lantern in SVG and renders EAH as real, accessible text', () => {
    expect(component).toContain('<svg')
    expect(component).toContain('<span className={styles.wordmark}>EAH</span>')
    expect(component).toContain('role="img"')
    expect(component).not.toContain('next/image')
    expect(component).not.toContain('/eah-word.webp')
    expect(component).not.toContain('/eah-crown.webp')
  })

  it('supports touch activation and keyboard focus without replacing navigation', () => {
    expect(component).toContain("event.pointerType !== 'touch'")
    expect(component).toContain('onPointerDown={handlePointerDown}')
    expect(component).toContain("data-active={touchActive}")
    expect(css).toContain(":global(a:focus-visible) > .logo")
    expect(css).toContain(".logo[data-active='true']")
  })

  it('animates the smoke with compositor-friendly styling and respects reduced motion', () => {
    expect(css).toContain('stroke-dashoffset')
    expect(css).toContain('transform:')
    expect(css).toContain('@media (prefers-reduced-motion: reduce)')
    expect(css).toContain('transition: none')
  })

  it('uses the shared animated logo in the homepage hero', () => {
    const homeBrand = readFileSync(HOME_BRAND_PATH, 'utf-8')
    expect(homeBrand).toContain("import Logo from './logo'")
    expect(homeBrand).toContain('<Logo size="lg" variant="full"')
    expect(homeBrand).not.toContain('next/image')
  })

  it('uses the vector mark for browser metadata and the PWA', () => {
    const manifest = readFileSync(MANIFEST_PATH, 'utf-8')
    const layout = readFileSync(LAYOUT_PATH, 'utf-8')
    const mark = readFileSync(MARK_PATH, 'utf-8')
    expect(mark).toContain('<svg')
    expect(manifest).toContain("src: '/eah-mark.svg'")
    expect(manifest).toContain("purpose: 'maskable'")
    expect(layout).toContain("url: '/eah-mark.svg'")
  })
})
