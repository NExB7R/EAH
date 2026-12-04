import { describe, expect, it } from 'vitest'
import { requireSuccessfulQuery } from './query-result'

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
