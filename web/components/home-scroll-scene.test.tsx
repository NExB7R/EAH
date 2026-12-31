import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import HomeScrollScene, { type HomeScrollSceneVariant } from './home-scroll-scene'

const MOTION_CSS = readFileSync(join(__dirname, 'home-scroll-scene.module.css'), 'utf-8')

const variants: HomeScrollSceneVariant[] = [
  'hero',
  'nearby',
  'featured',
  'trending',
  'offers',
  'new',
  'suggested',
  'worlds',
]

describe('HomeScrollScene', () => {
  it.each(variants)('preserves its content and exposes the %s motion identity', (variant) => {
    const { container, getByRole } = render(
      <HomeScrollScene variant={variant}>
        <section aria-label="محتوى القسم" />
      </HomeScrollScene>,
    )

    expect(container.firstElementChild).toHaveAttribute('data-eah-scroll-scene', variant)
    expect(getByRole('region', { name: 'محتوى القسم' })).toBeInTheDocument()
  })
  it('uses one subtle compositor-friendly scene entrance and disables it for reduced motion', () => {
    expect(MOTION_CSS.match(/@keyframes\s+[\w-]+/g)).toEqual(['@keyframes eah-home-scene-arrive'])
    expect(MOTION_CSS).toContain('transform: translate3d(0, 8px, 0);')
    expect(MOTION_CSS).toContain('opacity: 0.96;')
    expect(MOTION_CSS).toContain('animation-timeline: view();')
    expect(MOTION_CSS).toContain('animation-range: entry 0% cover 28%;')
    expect(MOTION_CSS).toMatch(
      /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?animation:\s*none\s*!important;/,
    )
    expect(MOTION_CSS).not.toMatch(/\b(filter|backdrop-filter|box-shadow)\s*:/)
    expect(MOTION_CSS).not.toMatch(/translate3d\((?:-?\d+px),/)
  })
})
