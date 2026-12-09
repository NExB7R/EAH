export type SeasonalEdition = 'ramadan-2027' | 'eid-fitr-2027'
export type SeasonalEditionMode = 'auto' | 'off' | SeasonalEdition

export type SeasonalEditionResolution = {
  edition: SeasonalEdition | null
  isPreview: boolean
}

type ResolveSeasonalEditionOptions = {
  now?: Date
  mode?: string | null
  preview?: string | null
  role?: string | null
}

const RAMADAN_START = '2027-02-08'
const RAMADAN_END = '2027-03-08'
const EID_START = '2027-03-09'
const EID_END = '2027-03-12'

const NO_EDITION: SeasonalEditionResolution = {
  edition: null,
  isPreview: false,
}

function getCairoDateKey(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Cairo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]))
  return `${values.year}-${values.month}-${values.day}`
}

function isSeasonalEdition(value: string | null | undefined): value is SeasonalEdition {
  return value === 'ramadan-2027' || value === 'eid-fitr-2027'
}

/**
 * Resolve a seasonal visual edition using Cairo-local calendar dates.
 * A valid preview query is honored only for a server-verified super-admin.
 * The environment override can correct the one-day uncertainty that remains
 * until Egypt's official moon-sighting notice.
 */
export function resolveSeasonalEdition({
  now = new Date(),
  mode = 'auto',
  preview = null,
  role = null,
}: ResolveSeasonalEditionOptions = {}): SeasonalEditionResolution {
  if (isSeasonalEdition(preview) && role === 'super_admin') {
    return { edition: preview, isPreview: true }
  }

  const normalizedMode = mode?.trim().toLowerCase() ?? 'auto'
  if (normalizedMode === 'off') return NO_EDITION
  if (isSeasonalEdition(normalizedMode)) {
    return { edition: normalizedMode, isPreview: false }
  }
  if (normalizedMode !== 'auto') return NO_EDITION

  const today = getCairoDateKey(now)
  if (today >= RAMADAN_START && today <= RAMADAN_END) {
    return { edition: 'ramadan-2027', isPreview: false }
  }
  if (today >= EID_START && today <= EID_END) {
    return { edition: 'eid-fitr-2027', isPreview: false }
  }

  return NO_EDITION
}
