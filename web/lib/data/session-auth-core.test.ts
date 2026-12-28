import { AuthSessionMissingError } from '@supabase/supabase-js'
import { describe, expect, it } from 'vitest'
import { isExpectedMissingAuthSessionError } from './session-auth-core'

describe('isExpectedMissingAuthSessionError', () => {
  it('recognizes Supabase missing-session responses as a normal guest state', () => {
    expect(isExpectedMissingAuthSessionError(new AuthSessionMissingError())).toBe(true)
  })

  it('does not hide network or other authentication failures', () => {
    expect(isExpectedMissingAuthSessionError(new Error('network unavailable'))).toBe(false)
    expect(isExpectedMissingAuthSessionError(new Error('JWT expired'))).toBe(false)
  })

  it('does not trust an error name or message without the Supabase auth marker', () => {
    const forged = Object.assign(new Error('Auth session missing!'), {
      name: 'AuthSessionMissingError',
    })
    expect(isExpectedMissingAuthSessionError(forged)).toBe(false)
  })
})
