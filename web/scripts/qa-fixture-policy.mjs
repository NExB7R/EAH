export const EAH_PRODUCTION_PROJECT_REF = 'npmpiivmdksdirrumbmt'
export const QA_CLEANUP_CONFIRMATION = 'REMOVE-ALL-EAH-QA-FIXTURES'

export function getSupabaseProjectRef(rawUrl) {
  let target
  try {
    target = new URL(rawUrl)
  } catch {
    throw new Error('QA Supabase URL is invalid.')
  }

  if (target.protocol !== 'https:') {
    throw new Error('QA Supabase URL must use HTTPS.')
  }

  if (!target.hostname.endsWith('.supabase.co')) {
    throw new Error('QA Supabase URL must use a Supabase project host.')
  }

  const ref = target.hostname.slice(0, -'.supabase.co'.length)
  if (!/^[a-z0-9]{20}$/.test(ref)) {
    throw new Error('QA Supabase URL does not contain a valid project ref.')
  }

  return ref
}

export function assertQaProjectTarget({
  supabaseUrl,
  allowedProjectRef,
  appSupabaseUrl,
  productionProjectRef = EAH_PRODUCTION_PROJECT_REF,
}) {
  if (!supabaseUrl || !allowedProjectRef) {
    throw new Error('Set EAH_QA_SUPABASE_URL and EAH_QA_ALLOWED_PROJECT_REF for a dedicated QA project.')
  }

  const targetRef = getSupabaseProjectRef(supabaseUrl)
  if (targetRef === productionProjectRef) {
    throw new Error('Blocked: the EAH production project can never be used for QA fixture writes.')
  }

  if (targetRef !== allowedProjectRef.trim()) {
    throw new Error('Blocked: QA Supabase URL does not match EAH_QA_ALLOWED_PROJECT_REF.')
  }

  if (appSupabaseUrl && getSupabaseProjectRef(appSupabaseUrl) !== targetRef) {
    throw new Error('Blocked: the local app and fixture runner point to different Supabase projects.')
  }

  return targetRef
}

export function buildFixtureSlug(batchCode, suffix, publicFixture = true) {
  if (!/^[a-f0-9]{8}$/.test(batchCode)) throw new Error('Invalid QA batch code.')
  if (!/^[a-z0-9-]+$/.test(suffix)) throw new Error('Invalid QA fixture suffix.')
  return (publicFixture ? 'eah-e2e-public-' : 'eah-qa-test-') + batchCode + '-' + suffix
}
