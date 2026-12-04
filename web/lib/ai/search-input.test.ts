import { describe, expect, it } from 'vitest'
import { sanitizeSearchInput } from './search-input'

describe('sanitizeSearchInput', () => {
  it('preserves Arabic and Latin words, digits and hyphenated names', () => {
    expect(sanitizeSearchInput('مطعم النور Al-Noor 24')).toBe('مطعم النور Al-Noor 24')
  })

  it('removes PostgREST filter grammar and SQL wildcard characters', () => {
    expect(sanitizeSearchInput('x),or(name.ilike.*),%_"|&!{}[]:')).toBe('x or name ilike')
  })

  it('normalizes punctuation to spaces without joining separate words', () => {
    expect(sanitizeSearchInput('كشري، التحرير (شبين)')).toBe('كشري التحرير شبين')
  })

  it('rejects non-string values and enforces the 80-character bound', () => {
    expect(sanitizeSearchInput(null)).toBe('')
    expect(sanitizeSearchInput({ query: 'مطعم' })).toBe('')
    expect(sanitizeSearchInput('ا'.repeat(100))).toHaveLength(80)
  })
})
