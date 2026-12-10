export type AdSlotApprovalAvailability =
  | { ok: true }
  | { ok: false; reason: 'read_error' | 'inactive' }

/** Require an active placement before an admin can approve or resume its ad. */
export function resolveAdSlotApprovalAvailability(input: {
  slot: { is_active: boolean } | null
  hasError: boolean
}): AdSlotApprovalAvailability {
  if (input.hasError) return { ok: false, reason: 'read_error' }
  if (!input.slot?.is_active) return { ok: false, reason: 'inactive' }
  return { ok: true }
}
