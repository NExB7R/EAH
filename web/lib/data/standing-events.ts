export type StandingEvent = {
  id: string
  action: string
  previous_standing: string | null
  new_standing: string | null
  reason: string | null
  expires_at: string | null
  created_at: string
  admin_name: string | null
}

type AdminRelation =
  | { display_name: string | null }
  | { display_name: string | null }[]
  | null

type StandingEventRow = Omit<StandingEvent, 'admin_name'> & {
  admin: AdminRelation
}

export type StandingEventsResult = {
  available: boolean
  events: StandingEvent[]
}

export function buildStandingEventsResult(
  rows: readonly StandingEventRow[] | null | undefined,
  queryFailed: boolean,
): StandingEventsResult {
  if (queryFailed) return { available: false, events: [] }

  const events = (rows ?? []).map(({ admin, ...event }) => ({
    ...event,
    admin_name:
      (Array.isArray(admin) ? admin[0]?.display_name : admin?.display_name) ?? 'الإدارة',
  }))

  return { available: true, events }
}
