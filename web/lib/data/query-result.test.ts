import { describe, expect, it } from 'vitest'
import { requireSuccessfulCountQuery, requireSuccessfulQuery } from './query-result'

describe('requireSuccessfulQuery', () => {
  it('returns data when the query succeeds', () => {
    expect(requireSuccessfulQuery({ data: ['record'], error: null }, 'failed')).toEqual([
      'record',
    ])
  })

  it('preserves successful empty results', () => {
    expect(requireSuccessfulQuery({ data: [], error: null }, 'failed')).toEqual([])
  })

  it('throws a stable message when the query fails', () => {
    expect(() =>
      requireSuccessfulQuery(
        { data: null, error: new Error('provider details must not be exposed') },
        'تعذر تحميل بيانات المستخدم. حاول مرة أخرى.',
      ),
    ).toThrow('تعذر تحميل بيانات المستخدم. حاول مرة أخرى.')
  })
})


describe('requireSuccessfulCountQuery', () => {
  it('preserves an exact zero count', () => {
    expect(
      requireSuccessfulCountQuery({ data: [], count: 0, error: null }, 'failed'),
    ).toEqual({ data: [], count: 0 })
  })

  it('preserves positive and unavailable counts distinctly', () => {
    expect(
      requireSuccessfulCountQuery({ data: [], count: 25, error: null }, 'failed').count,
    ).toBe(25)
    expect(
      requireSuccessfulCountQuery({ data: [], count: null, error: null }, 'failed').count,
    ).toBeNull()
  })

  it('throws a stable message when the count query fails', () => {
    expect(() =>
      requireSuccessfulCountQuery(
        { data: [], count: 0, error: new Error('provider detail') },
        'تعذر التحقق من العدد. حاول مرة أخرى.',
      ),
    ).toThrow('تعذر التحقق من العدد. حاول مرة أخرى.')
  })
})
