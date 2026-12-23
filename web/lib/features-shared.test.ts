import { describe, expect, it } from 'vitest'
import { DEFAULT_FLAGS } from './features-shared'

describe('default EAH feature flags', () => {
  it('keeps discovery sections available without a demo override', () => {
    expect(DEFAULT_FLAGS).toMatchObject({
      featured_enabled: true,
      trends_enabled: true,
      offers_enabled: true,
      new_enabled: true,
      nearby_enabled: true,
    })
  })

  it('keeps optional live statistics disabled until real traffic exists', () => {
    expect(DEFAULT_FLAGS.live_stats_enabled).toBe(false)
  })
})
