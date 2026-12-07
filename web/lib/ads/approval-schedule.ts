import { parseCairoLocalDateTime } from '@/lib/utils/timezone'

type ResolveAdApprovalScheduleInput = {
  requestedStart?: string | null
  requestedEnd?: string | null
  existingStart?: string | null
  existingEnd?: string | null
  now?: Date
}

export type ResolvedAdApprovalSchedule = {
  startsAt: Date
  endsAt: Date | null
}

/**
 * Preserve the dates already submitted by the advertiser unless the admin
 * supplies an explicit replacement. Date inputs are interpreted in Cairo time.
 */
export function resolveAdApprovalSchedule(
  input: ResolveAdApprovalScheduleInput,
): ResolvedAdApprovalSchedule | null {
  const now = input.now ? new Date(input.now) : new Date()
  const requestedStart = input.requestedStart?.trim()
  const requestedEnd = input.requestedEnd?.trim()

  const startsAt = requestedStart
    ? parseCairoLocalDateTime(requestedStart)
    : input.existingStart
      ? new Date(input.existingStart)
      : now

  const endsAt = requestedEnd
    ? parseCairoLocalDateTime(requestedEnd)
    : input.existingEnd
      ? new Date(input.existingEnd)
      : null

  if (!startsAt || !Number.isFinite(startsAt.getTime())) return null
  if (endsAt && (!Number.isFinite(endsAt.getTime()) || endsAt <= startsAt || endsAt <= now)) {
    return null
  }

  return { startsAt, endsAt }
}
