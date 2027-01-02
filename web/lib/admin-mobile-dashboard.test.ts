import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const DASHBOARD_PATH = join(__dirname, '..', 'app', 'admin', 'page.tsx')
const STYLES_PATH = join(__dirname, '..', 'app', 'admin', 'page.module.css')

describe('admin mobile dashboard hierarchy', () => {
  const page = readFileSync(DASHBOARD_PATH, 'utf-8')
  const css = readFileSync(STYLES_PATH, 'utf-8')

  it('retains the semantic operations panel and its existing dashboard sections', () => {
    expect(page).toContain('aria-labelledby="admin-priority-title"')
    expect(page).toContain('aria-labelledby="admin-overview-title"')
    expect(page).toContain('aria-labelledby="admin-orders-title"')
    expect(page).toContain('<aside className={styles.colSide}>')
    expect(page).toContain('<div className={styles.colMain}>')
  })

  it('places welcome, priority work, controls, metrics, orders and activity in order', () => {
    expect(css).toMatch(/\.wrap > \.welcome\s*\{\s*order:\s*0;/s)
    expect(css).toMatch(/\.wrap > \.prioritySection\s*\{\s*order:\s*1;/s)
    expect(css).toMatch(/\.colSide\s*\{\s*order:\s*2;/s)
    expect(css).toMatch(/admin-overview-title[\s\S]*?order:\s*3;/)
    expect(css).toMatch(/admin-orders-title[\s\S]*?order:\s*4;/)
    expect(css).toMatch(/\.colMain\s*\{\s*order:\s*6;/s)
    expect(css).toMatch(/\.twoCol\s*\{\s*display:\s*contents;/s)
    expect(css).not.toMatch(/\.colSide\s*\{\s*display:\s*contents;/s)
  })

  it('keeps KPIs and grouped controls readable below 380px', () => {
    expect(css).toMatch(
      /@media \(max-width: 380px\)[\s\S]*?\.kpiGrid,\s*\.orderGrid,\s*\.quickGroups \.quickList\s*\{[^}]*grid-template-columns:\s*repeat\(2,/s,
    )
  })
})
