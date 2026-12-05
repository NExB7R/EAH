export const EAH_PRODUCTION_PROJECT_REF = 'npmpiivmdksdirrumbmt'
export const QA_CLEANUP_CONFIRMATION = 'REMOVE-ALL-EAH-QA-FIXTURES'
export const QA_FIXTURE_TABLES = Object.freeze([
  'auth.users', 'profiles', 'user_roles', 'businesses', 'business_branches',
  'business_locations', 'business_contact_methods', 'business_media',
  'business_subscriptions', 'merchant_order_settings', 'offers', 'business_menu_items',
  'order_requests', 'business_reviews', 'business_comments', 'comment_likes',
  'comment_thread_follows', 'favorites', 'business_follows', 'notifications',
  'audit_logs', 'points_log', 'referrals', 'customer_order_stats', 'user_preferences',
  'business_activities', 'page_view_events', 'business_insights',
  'business_change_requests', 'moderation_queue', 'area_requests', 'reports',
  'merchant_applications', 'verification_requests', 'customer_locations', 'chats',
  'ads', 'announcements', 'order_reactions', 'promo_posts', 'business_features',
  'storage_object',
])
const fixtureTableSet = new Set(QA_FIXTURE_TABLES)
export function getSupabaseProjectRef(rawUrl) {
  let target
  try { target = new URL(rawUrl) } catch { throw new Error('QA Supabase URL is invalid.') }
  if (target.protocol !== 'https:') throw new Error('QA Supabase URL must use HTTPS.')
  if (!target.hostname.endsWith('.supabase.co')) throw new Error('QA Supabase URL must use a Supabase project host.')
  const ref = target.hostname.slice(0, -'.supabase.co'.length)
  if (!/^[a-z0-9]{20}$/.test(ref)) throw new Error('QA Supabase URL does not contain a valid project ref.')
  return ref
}
export function assertQaProjectTarget({ supabaseUrl, allowedProjectRef, appSupabaseUrl, productionProjectRef = EAH_PRODUCTION_PROJECT_REF }) {
  if (!supabaseUrl || !allowedProjectRef) throw new Error('Set EAH_QA_SUPABASE_URL and EAH_QA_ALLOWED_PROJECT_REF for a dedicated QA project.')
  const targetRef = getSupabaseProjectRef(supabaseUrl)
  if (targetRef === productionProjectRef) throw new Error('Blocked: the EAH production project can never be used for QA fixture writes.')
  if (targetRef !== allowedProjectRef.trim()) throw new Error('Blocked: QA Supabase URL does not match EAH_QA_ALLOWED_PROJECT_REF.')
  if (appSupabaseUrl && getSupabaseProjectRef(appSupabaseUrl) !== targetRef) throw new Error('Blocked: the local app and fixture runner point to different Supabase projects.')
  return targetRef
}
export function buildFixtureSlug(batchCode, suffix, publicFixture = true) {
  if (!/^[a-f0-9]{8}$/.test(batchCode)) throw new Error('Invalid QA batch code.')
  if (!/^[a-z0-9-]+$/.test(suffix)) throw new Error('Invalid QA fixture suffix.')
  return (publicFixture ? 'eah-e2e-public-' : 'eah-qa-test-') + batchCode + '-' + suffix
}
export function validateFixtureRecord(record) {
  if (!record || typeof record !== 'object' || Array.isArray(record)) throw new Error('QA fixture record must be an object.')
  if (!fixtureTableSet.has(record.table_name)) throw new Error('Unsupported QA fixture table: ' + String(record.table_name))
  if (!Number.isInteger(record.sequence_no) || record.sequence_no < 1) throw new Error('QA fixture sequence_no must be a positive integer.')
  const key = record.record_key
  if (!key || typeof key !== 'object' || Array.isArray(key)) throw new Error('QA fixture record_key must be a non-empty object.')
  const entries = Object.entries(key)
  if (!entries.length || entries.length > 3) throw new Error('QA fixture record_key must contain between one and three key fields.')
  for (const [name, value] of entries) {
    if (!/^[a-z][a-z0-9_]{0,62}$/i.test(name)) throw new Error('QA fixture record_key contains an invalid field name.')
    if (!['string', 'number', 'boolean'].includes(typeof value) ||
        (typeof value === 'string' && !value.trim()) ||
        (typeof value === 'number' && !Number.isFinite(value))) {
      throw new Error('QA fixture record_key values must be non-empty finite scalar values.')
    }
  }
  if (record.table_name === 'auth.users' && (entries.length !== 1 || typeof key.id !== 'string')) throw new Error('Auth fixture records must be keyed by the Auth user id.')
  if (record.table_name === 'storage_object' &&
      (entries.length !== 2 || typeof key.bucket !== 'string' || typeof key.path !== 'string' ||
       !key.bucket.trim() || !key.path.trim() || key.path.startsWith('/') ||
       key.path.split('/').some((part) => part === '..'))) {
    throw new Error('Storage fixture records require a safe bucket and object path.')
  }
  return { ...record, record_key: Object.fromEntries(entries) }
}
export function orderFixtureRecordsForCleanup(records) {
  if (!Array.isArray(records)) throw new Error('QA fixture records must be an array.')
  return records.map(validateFixtureRecord).sort((a, b) =>
    a.sequence_no === b.sequence_no ? String(b.id || '').localeCompare(String(a.id || '')) : b.sequence_no - a.sequence_no)
}
export function getBatchCleanupConfirmation(batchCode) {
  if (!/^[a-f0-9]{8}$/.test(batchCode)) throw new Error('Invalid QA batch code.')
  return 'CLEAN-EAH-QA-BATCH-' + batchCode
}
