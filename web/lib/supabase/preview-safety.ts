export const EAH_PRIMARY_SUPABASE_PROJECT_REF = 'npmpiivmdksdirrumbmt'
export const EAH_REQUIRED_QA_PROJECT_REF = 'qtuiklyvlboazwcgyvoz'

export type PreviewDatabaseEnvironment = {
  vercelEnv?: string
  supabaseUrl?: string
  allowedProjectRef?: string
}

/** Accept only a canonical HTTPS URL for a Supabase project. */
export function getSupabaseProjectRef(value: string | undefined): string | null {
  if (!value?.trim()) return null

  try {
    const url = new URL(value)
    if (
      url.protocol !== 'https:' ||
      url.username ||
      url.password ||
      url.port ||
      url.pathname !== '/' ||
      url.search ||
      url.hash
    ) {
      return null
    }

    const match = url.hostname.toLowerCase().match(/^([a-z0-9]{20})\.supabase\.co$/)
    return match?.[1] ?? null
  } catch {
    return null
  }
}

/**
 * Vercel Preview is allowed to use only the isolated EAH QA project.
 * The primary EAH project is rejected explicitly, even if misconfigured
 * as the allow-listed project ref.
 */
export function getVercelPreviewDatabaseError({
  vercelEnv,
  supabaseUrl,
  allowedProjectRef,
}: PreviewDatabaseEnvironment): string | null {
  if (vercelEnv !== 'preview') return null

  if (!allowedProjectRef?.trim()) {
    return 'Vercel Preview requires EAH_QA_ALLOWED_PROJECT_REF.'
  }

  const configuredRef = allowedProjectRef.trim().toLowerCase()
  if (
    configuredRef === EAH_PRIMARY_SUPABASE_PROJECT_REF ||
    configuredRef !== EAH_REQUIRED_QA_PROJECT_REF
  ) {
    return 'Vercel Preview is not allow-listed for the approved EAH QA project.'
  }

  const actualRef = getSupabaseProjectRef(supabaseUrl)
  if (!actualRef) {
    return 'Vercel Preview requires a canonical HTTPS Supabase project URL.'
  }

  if (actualRef === EAH_PRIMARY_SUPABASE_PROJECT_REF) {
    return 'Vercel Preview cannot connect to the primary EAH database.'
  }

  if (actualRef !== configuredRef) {
    return 'Vercel Preview Supabase URL does not match the approved QA project ref.'
  }

  return null
}

/** Fail the build/runtime rather than silently falling back to Production. */
export function assertVercelPreviewDatabaseIsIsolated(
  environment: PreviewDatabaseEnvironment,
): void {
  const error = getVercelPreviewDatabaseError(environment)
  if (error) {
    throw new Error('EAH Preview database isolation: ' + error)
  }
}

export type PreviewServiceKeyEnvironment = {
  vercelEnv?: string
  serviceRoleKey?: string
}

/** A Vercel Preview must never start without its own QA server-side key. */
export function getVercelPreviewServiceRoleKeyError({
  vercelEnv,
  serviceRoleKey,
}: PreviewServiceKeyEnvironment): string | null {
  if (vercelEnv !== 'preview') return null
  if (!serviceRoleKey?.trim()) {
    return 'Vercel Preview requires a QA-only SUPABASE_SERVICE_ROLE_KEY.'
  }
  return null
}

export function assertVercelPreviewServiceRoleKeyIsConfigured(
  environment: PreviewServiceKeyEnvironment,
): void {
  const error = getVercelPreviewServiceRoleKeyError(environment)
  if (error) throw new Error('EAH Preview secret isolation: ' + error)
}
