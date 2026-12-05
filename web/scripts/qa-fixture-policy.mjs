import { createHash } from 'node:crypto'
import { lstatSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

export const EAH_PRODUCTION_PROJECT_REF = 'npmpiivmdksdirrumbmt'
export const EAH_PRELAUNCH_TARGET_MODE = 'same-project-prelaunch'
export const EAH_PRELAUNCH_CONFIRMATION = 'I-ACKNOWLEDGE-EAH-PRELAUNCH-SAME-DB'
export const EAH_PRELAUNCH_BACKUP_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000
export const QA_CLEANUP_CONFIRMATION = 'REMOVE-ALL-EAH-QA-FIXTURES'
export const QA_FIXTURE_TABLES = Object.freeze([
  'auth.users', 'profiles', 'user_roles', 'businesses', 'business_branches',
  'business_locations', 'business_contact_methods', 'business_media',
  'business_subscriptions', 'merchant_order_settings', 'offers', 'business_menu_items',
  'order_requests', 'business_reviews', 'business_comments', 'comment_likes',
  'comment_thread_follows', 'favorites', 'business_follows', 'notifications',
  'audit_logs', 'points_log', 'referrals', 'customer_order_stats', 'order_counters', 'user_preferences',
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
export function verifyPrelaunchBackupManifest({
  manifestPath,
  expectedProjectRef = EAH_PRODUCTION_PROJECT_REF,
  now = Date.now(),
  maxAgeMs = EAH_PRELAUNCH_BACKUP_MAX_AGE_MS,
}) {
  if (!manifestPath) throw new Error('A verified local backup manifest is required before same-project QA writes.')
  const fullManifestPath = resolve(manifestPath)
  const manifestStat = lstatSync(fullManifestPath)
  if (!manifestStat.isFile() || (manifestStat.mode & 0o077) !== 0) {
    throw new Error('The backup manifest must be a regular file with private permissions (0600).')
  }
  const backupDirectory = dirname(fullManifestPath)
  const backupParent = dirname(backupDirectory)
  const parentStat = lstatSync(backupParent)
  if (!parentStat.isDirectory() || (parentStat.mode & 0o077) !== 0) {
    throw new Error('The backup parent must be a private real directory (0700), not a symbolic link.')
  }
  const directoryStat = lstatSync(backupDirectory)
  if (!directoryStat.isDirectory() || (directoryStat.mode & 0o077) !== 0) {
    throw new Error('The backup directory must be private (0700).')
  }

  let manifest
  try {
    manifest = JSON.parse(readFileSync(fullManifestPath, 'utf8'))
  } catch {
    throw new Error('The backup manifest is missing or is not valid JSON.')
  }
  if (
    manifest?.schema_version !== 1 ||
    manifest?.project_ref !== expectedProjectRef ||
    manifest?.scope !== 'application-schema-and-public-data' ||
    manifest?.auth_and_storage_included !== false
  ) {
    throw new Error('The backup manifest does not describe the expected EAH application-data backup.')
  }

  const createdAt = Date.parse(manifest.created_at)
  if (!Number.isFinite(createdAt) || createdAt > now + 60_000 || now - createdAt > maxAgeMs) {
    throw new Error('The EAH backup must be no more than seven days old.')
  }

  const requiredNames = ['roles.sql', 'schema.sql', 'data.sql']
  if (!Array.isArray(manifest.files) || manifest.files.length !== requiredNames.length) {
    throw new Error('The backup manifest must list roles.sql, schema.sql and data.sql.')
  }

  for (const name of requiredNames) {
    const entry = manifest.files.find((item) => item?.name === name)
    if (
      !entry ||
      !Number.isSafeInteger(entry.bytes) ||
      entry.bytes < 1 ||
      !/^[a-f0-9]{64}$/.test(entry.sha256 || '')
    ) {
      throw new Error('The backup manifest has an invalid entry for ' + name + '.')
    }

    const filePath = resolve(backupDirectory, name)
    if (dirname(filePath) !== backupDirectory) {
      throw new Error('Backup files must stay inside the private backup directory.')
    }
    const fileStat = lstatSync(filePath)
    if (!fileStat.isFile() || (fileStat.mode & 0o077) !== 0 || fileStat.size !== entry.bytes) {
      throw new Error('The backup file is missing, exposed or has an unexpected size: ' + name + '.')
    }
    const actualHash = createHash('sha256').update(readFileSync(filePath)).digest('hex')
    if (actualHash !== entry.sha256) {
      throw new Error('The backup file checksum does not match its manifest: ' + name + '.')
    }
  }

  return {
    projectRef: expectedProjectRef,
    createdAt: new Date(createdAt).toISOString(),
    files: requiredNames,
    manifestPath: fullManifestPath,
  }
}

export function assertQaProjectTarget({
  supabaseUrl,
  allowedProjectRef,
  appSupabaseUrl,
  targetMode,
  prelaunchConfirmation,
  backupManifestPath,
  productionProjectRef = EAH_PRODUCTION_PROJECT_REF,
}) {
  if (!supabaseUrl || !allowedProjectRef) {
    throw new Error('Set the exact EAH_QA_SUPABASE_URL and EAH_QA_ALLOWED_PROJECT_REF before QA writes.')
  }
  const targetRef = getSupabaseProjectRef(supabaseUrl)
  if (targetRef !== allowedProjectRef.trim()) {
    throw new Error('Blocked: Supabase URL does not match EAH_QA_ALLOWED_PROJECT_REF.')
  }
  if (appSupabaseUrl && getSupabaseProjectRef(appSupabaseUrl) !== targetRef) {
    throw new Error('Blocked: the local app and fixture runner point to different Supabase projects.')
  }

  if (targetRef === productionProjectRef) {
    if (targetMode !== EAH_PRELAUNCH_TARGET_MODE) {
      throw new Error('Blocked: EAH needs the explicit same-project pre-launch QA mode.')
    }
    if (prelaunchConfirmation !== EAH_PRELAUNCH_CONFIRMATION) {
      throw new Error('Blocked: explicit same-project pre-launch confirmation is missing.')
    }
    verifyPrelaunchBackupManifest({
      manifestPath: backupManifestPath,
      expectedProjectRef: productionProjectRef,
    })
    return targetRef
  }

  if (targetMode === EAH_PRELAUNCH_TARGET_MODE) {
    throw new Error('Blocked: same-project pre-launch mode is reserved for the exact EAH project.')
  }
  return targetRef
}
export function buildFixtureSlug(batchCode, suffix) {
  if (!/^[a-f0-9]{8}$/.test(batchCode)) throw new Error('Invalid QA batch code')
  if (!/^[a-z0-9-]+$/.test(suffix)) throw new Error('Invalid QA fixture suffix')
  // Every QA activity remains excluded from all ordinary public routes, including E2E targets.
  return 'eah-qa-test-' + batchCode + '-' + suffix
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
  if (record.table_name === 'order_counters') {
    if (
      entries.length !== 3 ||
      typeof key.year_month !== 'string' ||
      !/^\d{4}$/.test(key.year_month) ||
      !Number.isInteger(key.expected_last_seq) ||
      key.expected_last_seq < 1 ||
      typeof key.previous_state !== 'string'
    ) {
      throw new Error('Order counter fixture records require year_month, expected_last_seq and previous_state.')
    }
    let previous
    try {
      previous = JSON.parse(key.previous_state)
    } catch {
      throw new Error('Order counter snapshot is not valid JSON.')
    }
    if (
      previous !== null &&
      (!previous || typeof previous !== 'object' ||
        !Number.isInteger(previous.last_seq) || previous.last_seq < 0 ||
        typeof previous.updated_at !== 'string')
    ) {
      throw new Error('Order counter snapshot is invalid.')
    }
  }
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
export function classifyOrderCounterCleanup(current, recordKey) {
  if (!current) return { action: 'missing' }
  if (
    !recordKey ||
    typeof recordKey !== 'object' ||
    typeof recordKey.year_month !== 'string' ||
    !/^\d{4}$/.test(recordKey.year_month) ||
    !Number.isInteger(recordKey.expected_last_seq) ||
    recordKey.expected_last_seq < 1 ||
    typeof recordKey.previous_state !== 'string'
  ) {
    throw new Error('Order counter fixture snapshot is invalid.')
  }

  let previous
  try {
    previous = JSON.parse(recordKey.previous_state)
  } catch {
    throw new Error('Order counter previous state is not valid JSON.')
  }
  if (
    previous !== null &&
    (!previous ||
      typeof previous !== 'object' ||
      !Number.isInteger(previous.last_seq) ||
      previous.last_seq < 0 ||
      typeof previous.updated_at !== 'string')
  ) {
    throw new Error('Order counter previous state is invalid.')
  }

  if (current.year_month !== recordKey.year_month || !Number.isInteger(current.last_seq)) {
    throw new Error('Current order counter does not match the recorded fixture month.')
  }
  if (current.last_seq < recordKey.expected_last_seq) {
    throw new Error('Order counter is lower than the fixture sequence; refusing an unsafe cleanup.')
  }
  if (current.last_seq > recordKey.expected_last_seq) {
    return { action: 'retain', reason: 'counter_advanced_after_fixture' }
  }

  // Monthly order numbers are monotonic. Never decrement or delete this shared
  // counter: a request could arrive immediately after cleanup and reuse the number.
  return { action: 'retain', reason: 'monthly_sequence_is_monotonic' }
}

export function getBatchCleanupConfirmation(batchCode) {
  if (!/^[a-f0-9]{8}$/.test(batchCode)) throw new Error('Invalid QA batch code.')
  return 'CLEAN-EAH-QA-BATCH-' + batchCode
}

export const QA_PUBLIC_CHILD_VISIBILITY_SCOPES = Object.freeze({
  business_activities: Object.freeze({ column: 'business_id', relation: 'business' }),
  business_branches: Object.freeze({ column: 'business_id', relation: 'business' }),
  business_comments: Object.freeze({ column: 'business_id', relation: 'business' }),
  business_contact_methods: Object.freeze({ column: 'business_id', relation: 'business' }),
  business_follows: Object.freeze({ column: 'business_id', relation: 'business' }),
  business_food_categories: Object.freeze({ column: 'business_id', relation: 'business' }),
  business_locations: Object.freeze({ column: 'business_id', relation: 'business' }),
  business_media: Object.freeze({ column: 'business_id', relation: 'business' }),
  business_menu_items: Object.freeze({ column: 'business_id', relation: 'business' }),
  business_reviews: Object.freeze({ column: 'business_id', relation: 'business' }),
  comment_likes: Object.freeze({ column: 'comment_id', relation: 'comments' }),
  comment_thread_follows: Object.freeze({ column: 'business_id', relation: 'business' }),
  coupons: Object.freeze({ column: 'business_id', relation: 'business' }),
  reward_catalog: Object.freeze({ column: 'business_id', relation: 'business' }),
})

export const QA_PUBLIC_CHILD_TABLES = Object.freeze([
  'business_activities',
  'business_branches',
  'business_comments',
  'business_contact_methods',
  'business_follows',
  'business_food_categories',
  'business_locations',
  'business_media',
  'business_menu_items',
  'business_reviews',
  'comment_likes',
  'comment_thread_follows',
  'coupons',
  'offers',
  'reward_catalog',
])

export function assertQaFixturesHiddenFromPublic({
  businessVisible,
  parentHelperExposesQa,
  discoveryExposesQa,
  visibleChildTables = [],
  verifiedChildTables = [],
}) {
  if (parentHelperExposesQa !== false) {
    throw new Error('The public parent-visibility helper does not hide the QA business.')
  }
  if (businessVisible) {
    throw new Error('Public RLS exposes a published QA business through direct table access.')
  }
  if (discoveryExposesQa) {
    throw new Error('The public business discovery RPC exposes a QA fixture.')
  }
  if (!Array.isArray(verifiedChildTables)) {
    throw new Error('The public QA child-table verification result is invalid.')
  }
  const verified = new Set(verifiedChildTables)
  const missing = QA_PUBLIC_CHILD_TABLES.filter((table) => !verified.has(table))
  if (missing.length > 0) {
    throw new Error('Public QA child-table verification is incomplete: ' + missing.join(', '))
  }
  if (!Array.isArray(visibleChildTables) || visibleChildTables.length > 0) {
    throw new Error(
      'Public RLS exposes QA child records: ' +
      (Array.isArray(visibleChildTables) ? visibleChildTables.join(', ') : 'unknown'),
    )
  }
  return true
}
