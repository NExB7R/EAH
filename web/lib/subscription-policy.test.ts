import { describe, expect, it } from 'vitest'
import { isMissingSellerTrialRpc } from './subscription-policy'

describe('seller trial RPC readiness', () => {
  it('recognizes PostgREST and PostgreSQL missing-function errors', () => {
    expect(isMissingSellerTrialRpc({ code: 'PGRST202', message: 'Function not found in schema cache' })).toBe(true)
    expect(isMissingSellerTrialRpc({ code: '42883', message: 'undefined function' })).toBe(true)
  })

  it('recognizes schema-cache messages that name the trial RPC', () => {
    expect(
      isMissingSellerTrialRpc({
        code: 'PGRST204',
        message: 'Could not find the function public.start_business_trial in the schema cache',
      }),
    ).toBe(true)
    expect(
      isMissingSellerTrialRpc({
        code: 'XX000',
        message: 'public.start_business_trial does not exist',
      }),
    ).toBe(true)
  })

  it('does not mistake unique conflicts or transient service failures for a missing migration', () => {
    expect(isMissingSellerTrialRpc({ code: '23505', message: 'duplicate key value violates unique constraint' })).toBe(false)
    expect(isMissingSellerTrialRpc({ code: '57014', message: 'statement timeout' })).toBe(false)
    expect(isMissingSellerTrialRpc({ message: 'network connection failed' })).toBe(false)
  })
})
