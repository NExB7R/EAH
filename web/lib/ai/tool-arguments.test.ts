import { describe, expect, it } from 'vitest'
import { parseToolArguments } from './tool-arguments'

describe('parseToolArguments', () => {
  it('accepts valid discovery inputs with bounded limits', () => {
    expect(
      parseToolArguments(
        'search_businesses',
        JSON.stringify({ query: 'مطعم', area: 'شبين القناطر', limit: 10 }),
      ),
    ).toMatchObject({
      ok: true,
      value: { name: 'search_businesses', args: { query: 'مطعم', area: 'شبين القناطر', limit: 10 } },
    })
  })

  it('accepts each no-argument tool only with an empty object', () => {
    expect(parseToolArguments('get_my_stats', '{}').ok).toBe(true)
    expect(parseToolArguments('get_categories', '{}').ok).toBe(true)
    expect(parseToolArguments('get_categories', '{"unexpected":true}').ok).toBe(false)
  })

  it('rejects unknown tools, malformed JSON, arrays and null', () => {
    expect(parseToolArguments('drop_table', '{}').ok).toBe(false)
    expect(parseToolArguments('get_offers', '{')).toEqual({ ok: false })
    expect(parseToolArguments('get_offers', '[]').ok).toBe(false)
    expect(parseToolArguments('get_offers', 'null').ok).toBe(false)
  })

  it('rejects unknown properties instead of silently forwarding them', () => {
    expect(
      parseToolArguments(
        'search_businesses',
        JSON.stringify({ query: 'مطعم', user_id: 'someone-else' }),
      ).ok,
    ).toBe(false)
  })

  it('rejects invalid limits and unbounded text', () => {
    expect(parseToolArguments('get_trending', '{"limit":1000}').ok).toBe(false)
    expect(
      parseToolArguments('get_businesses_by_area', JSON.stringify({ area: 'x', limit: 21 })).ok,
    ).toBe(false)
    expect(
      parseToolArguments('search_businesses', JSON.stringify({ query: 'ا'.repeat(81) })).ok,
    ).toBe(false)
  })

  it('rejects malformed business slugs before querying the database', () => {
    expect(parseToolArguments('get_business_details', '{"slug":"public-activity-1"}').ok).toBe(true)
    expect(parseToolArguments('get_business_details', '{"slug":"../private"}').ok).toBe(false)
  })

  it('rejects arguments beyond the model-call size limit', () => {
    expect(parseToolArguments('search_businesses', JSON.stringify({ query: 'x'.repeat(5_000) }))).toEqual({
      ok: false,
    })
  })
})
