import { describe, expect, it } from 'vitest'
import { resolveAdSlotApprovalAvailability } from './slot-approval'

describe('resolveAdSlotApprovalAvailability', () => {
  it('allows approval when the selected slot is active', () => {
    expect(
      resolveAdSlotApprovalAvailability({
        slot: { is_active: true },
        hasError: false,
      }),
    ).toEqual({ ok: true })
  })

  it('rejects approval when the selected slot is disabled', () => {
    expect(
      resolveAdSlotApprovalAvailability({
        slot: { is_active: false },
        hasError: false,
      }),
    ).toEqual({ ok: false, reason: 'inactive' })
  })

  it('rejects approval when the selected slot no longer exists', () => {
    expect(
      resolveAdSlotApprovalAvailability({
        slot: null,
        hasError: false,
      }),
    ).toEqual({ ok: false, reason: 'inactive' })
  })

  it('fails closed when the slot state cannot be read', () => {
    expect(
      resolveAdSlotApprovalAvailability({
        slot: null,
        hasError: true,
      }),
    ).toEqual({ ok: false, reason: 'read_error' })
  })
})
