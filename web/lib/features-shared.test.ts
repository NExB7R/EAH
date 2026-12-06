import { describe, expect, it } from 'vitest'
import { applyLocalDemoHomeFeatures, DEFAULT_FLAGS } from './features-shared'

describe('local QA homepage feature flags', () => {
  it('restores only homepage discovery sections during an explicit local QA demo', () => {
    const storedFlags = {
      ...DEFAULT_FLAGS,
      featured_enabled: false,
      trends_enabled: false,
      offers_enabled: false,
      new_enabled: false,
      nearby_enabled: false,
      ai_agent_enabled: false,
      support_bot_enabled: false,
      live_stats_enabled: false,
    }

    const result = applyLocalDemoHomeFeatures(storedFlags, true)

    expect(result).toMatchObject({
      featured_enabled: true,
      trends_enabled: true,
      offers_enabled: true,
      new_enabled: true,
      nearby_enabled: true,
      ai_agent_enabled: false,
      support_bot_enabled: false,
      live_stats_enabled: false,
    })
  })

  it('respects every stored feature flag outside local QA demo mode', () => {
    const storedFlags = {
      ...DEFAULT_FLAGS,
      featured_enabled: false,
      trends_enabled: false,
      offers_enabled: false,
      new_enabled: false,
      nearby_enabled: false,
    }

    expect(applyLocalDemoHomeFeatures(storedFlags, false)).toEqual(storedFlags)
  })
})
