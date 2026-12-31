import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import HomeScrollScene, { type HomeScrollSceneVariant } from './home-scroll-scene'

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
})
