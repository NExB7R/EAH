import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const APP_DIR = join(__dirname, '..', 'app')
const COMPONENTS_DIR = join(__dirname, '..', 'components')
const layout = readFileSync(join(APP_DIR, 'layout.tsx'), 'utf-8')
const theme = readFileSync(join(APP_DIR, 'theme.css'), 'utf-8')

describe('EAH platform-wide neon glass theme', () => {
  it('loads the shared theme after the base global tokens', () => {
    expect(layout).toContain("import './globals.css'")
    expect(layout).toContain("import './theme.css'")
    expect(layout.indexOf("import './theme.css'")).toBeGreaterThan(
      layout.indexOf("import './globals.css'"),
    )
  })

  it('defines one shared gold-border and glass-surface language', () => {
    expect(theme).toContain('--border-purple-soft')
    expect(theme).toContain('--border-purple-strong')
    expect(theme).toContain('--surface-gradient-soft')
    expect(theme).toContain('--surface-gradient-strong')
    expect(theme).toContain('body::before')
    expect(theme).toContain('radial-gradient')
  })

  it('applies the shared surface language to discovery sections and cards', () => {
    const surfaces = [
      'featured-bento.module.css',
      'nearby-grid.module.css',
      'new-row.module.css',
      'offers-strip.module.css',
      'trending-row.module.css',
      'suggested-section.module.css',
      'three-worlds.module.css',
      'home-directory-empty.module.css',
      'site-footer.module.css',
    ]
    for (const filename of surfaces) {
      const css = readFileSync(join(COMPONENTS_DIR, filename), 'utf-8')
      expect(css, filename).toContain('var(--surface-gradient-soft)')
    }
  })

  it('keeps motion short, static-first and accessible', () => {
    expect(theme).toContain('@media (prefers-reduced-motion: reduce)')
    expect(theme).toContain('@media (prefers-reduced-transparency: reduce)')
    expect(theme).toContain('animation: none')
  })
})
