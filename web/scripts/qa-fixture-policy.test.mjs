import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { getProjectRefFromDatabaseUrl } from './backup-prelaunch.mjs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  assertQaProjectTarget,
  assertQaFixturesHiddenFromPublic,
  QA_PUBLIC_CHILD_TABLES,
  QA_PUBLIC_CHILD_VISIBILITY_SCOPES,
  buildFixtureSlug,
  EAH_PRODUCTION_PROJECT_REF,
  getSupabaseProjectRef,
  verifyPrelaunchBackupManifest,
  classifyOrderCounterCleanup,
  QA_CLEANUP_CONFIRMATION,
} from './qa-fixture-policy.mjs'

const qaUrl = 'https://abcdefghijklmnopqrst.supabase.co'
const eahUrl = 'https://' + EAH_PRODUCTION_PROJECT_REF + '.supabase.co'
const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const readRepositoryFile = (path) => readFileSync(resolve(repositoryRoot, path), 'utf8')

function createBackupFixture() {
  const root = mkdtempSync(join(tmpdir(), 'eah-qa-backup-root-'))
  chmodSync(root, 0o700)
  const directory = join(root, 'backup')
  mkdirSync(directory, { mode: 0o700 })
  const files = ['roles.sql', 'schema.sql', 'data.sql'].map((name) => {
    const contents = '-- verified fixture backup: ' + name + '\n'
    writeFileSync(join(directory, name), contents, { mode: 0o600 })
    return {
      name,
      bytes: Buffer.byteLength(contents),
      sha256: createHash('sha256').update(contents).digest('hex'),
    }
  })
  const manifestPath = join(directory, 'manifest.json')
  const manifest = {
    schema_version: 1,
    project_ref: EAH_PRODUCTION_PROJECT_REF,
    created_at: new Date().toISOString(),
    scope: 'application-schema-and-public-data',
    auth_and_storage_included: false,
    files,
  }
  writeFileSync(manifestPath, JSON.stringify(manifest), { mode: 0o600 })
  return { root, directory, manifestPath, files }
}

test('extracts a Supabase project ref', () => assert.equal(getSupabaseProjectRef(qaUrl), 'abcdefghijklmnopqrst'))

test('rejects non-HTTPS URLs and non-Supabase hosts', () => {
  assert.throws(() => getSupabaseProjectRef('http://abcdefghijklmnopqrst.supabase.co'), /HTTPS/)
  assert.throws(() => getSupabaseProjectRef('https://example.com'), /Supabase project host/)
})

test('blocks the primary EAH project even with legacy consent and a verified backup', () => {
  const backup = createBackupFixture()
  try {
    assert.throws(() => assertQaProjectTarget({
      supabaseUrl: eahUrl,
      allowedProjectRef: EAH_PRODUCTION_PROJECT_REF,
      appSupabaseUrl: eahUrl,
      targetMode: 'same-project-prelaunch',
      prelaunchConfirmation: 'I-ACKNOWLEDGE-EAH-PRELAUNCH-SAME-DB',
      backupManifestPath: backup.manifestPath,
    }), /primary EAH Supabase project is never an allowed QA target/)
    assert.throws(() => assertQaProjectTarget({
      supabaseUrl: eahUrl,
      allowedProjectRef: 'abcdefghijklmnopqrst',
      appSupabaseUrl: 'https://abcdefghijklmnopqrst.supabase.co',
    }), /primary EAH Supabase project is never an allowed QA target/)
  } finally {
    rmSync(backup.root, { recursive: true, force: true })
  }
})

test('requires the runner and local app to match an allow-listed dedicated QA project', () => {
  assert.throws(() => assertQaProjectTarget({
    supabaseUrl: qaUrl,
    allowedProjectRef: 'zyxwvutsrqponmlkjihg',
  }), /does not match/)
  assert.throws(() => assertQaProjectTarget({
    supabaseUrl: qaUrl,
    allowedProjectRef: 'abcdefghijklmnopqrst',
    appSupabaseUrl: 'https://zyxwvutsrqponmlkjihg.supabase.co',
  }), /different Supabase projects/)
  assert.equal(assertQaProjectTarget({
    supabaseUrl: qaUrl,
    allowedProjectRef: 'abcdefghijklmnopqrst',
    appSupabaseUrl: qaUrl,
  }), 'abcdefghijklmnopqrst')
})

test('rejects legacy same-project flags even when a dedicated QA URL is configured', () => {
  assert.throws(() => assertQaProjectTarget({
    supabaseUrl: qaUrl,
    allowedProjectRef: 'abcdefghijklmnopqrst',
    appSupabaseUrl: qaUrl,
    targetMode: 'same-project-prelaunch',
  }), /legacy same-project QA controls are disabled/)
})

test('recognizes the EAH project ref in direct and session-pooler database URLs', () => {
  assert.equal(
    getProjectRefFromDatabaseUrl('postgresql://postgres:secret@db.' + EAH_PRODUCTION_PROJECT_REF + '.supabase.co:5432/postgres'),
    EAH_PRODUCTION_PROJECT_REF,
  )
  assert.equal(
    getProjectRefFromDatabaseUrl('postgresql://postgres.' + EAH_PRODUCTION_PROJECT_REF + ':secret@aws-0-eu-central-1.pooler.supabase.com:5432/postgres'),
    EAH_PRODUCTION_PROJECT_REF,
  )
})

test('rejects a backup URL that does not identify a Supabase project', () => {
  assert.throws(() => getProjectRefFromDatabaseUrl('postgresql://postgres:secret@db.example.com:5432/postgres'), /Could not identify/)
  assert.throws(() => getProjectRefFromDatabaseUrl('https://example.com'), /postgres or postgresql/)
})

test('keeps monthly order counters monotonic after fixture cleanup', () => {
  assert.deepEqual(
    classifyOrderCounterCleanup(
      { year_month: '2612', last_seq: 1 },
      { year_month: '2612', expected_last_seq: 1, previous_state: 'null' },
    ),
    { action: 'retain', reason: 'monthly_sequence_is_monotonic' },
  )
  assert.deepEqual(
    classifyOrderCounterCleanup(
      { year_month: '2612', last_seq: 8 },
      {
        year_month: '2612',
        expected_last_seq: 8,
        previous_state: JSON.stringify({ last_seq: 7, updated_at: '2026-12-05T12:00:00.000Z' }),
      },
    ),
    { action: 'retain', reason: 'monthly_sequence_is_monotonic' },
  )
})

test('retains a monthly counter when another order consumed a later number', () => {
  assert.deepEqual(
    classifyOrderCounterCleanup(
      { year_month: '2612', last_seq: 2 },
      { year_month: '2612', expected_last_seq: 1, previous_state: 'null' },
    ),
    { action: 'retain', reason: 'counter_advanced_after_fixture' },
  )
})


test('rejects unsafe order counter snapshots and never lowers a concurrent counter', () => {
  assert.throws(
    () => classifyOrderCounterCleanup(
      { year_month: '2612', last_seq: 8 },
      { year_month: '2612', expected_last_seq: 8, previous_state: 'invalid' },
    ),
    /not valid JSON/,
  )
  assert.throws(
    () => classifyOrderCounterCleanup(
      { year_month: '2612', last_seq: 3 },
      { year_month: '2612', expected_last_seq: 8, previous_state: 'null' },
    ),
    /lower than the fixture sequence/,
  )
})

test('queries public child resources only through their QA business/comment foreign keys', () => {
  assert.deepEqual(QA_PUBLIC_CHILD_VISIBILITY_SCOPES.business_activities, {
    column: 'business_id',
    relation: 'business',
  })
  assert.deepEqual(QA_PUBLIC_CHILD_VISIBILITY_SCOPES.business_follows, {
    column: 'business_id',
    relation: 'business',
  })
  assert.deepEqual(QA_PUBLIC_CHILD_VISIBILITY_SCOPES.comment_thread_follows, {
    column: 'business_id',
    relation: 'business',
  })
  assert.deepEqual(QA_PUBLIC_CHILD_VISIBILITY_SCOPES.comment_likes, {
    column: 'comment_id',
    relation: 'comments',
  })
})

test('tracks every public child resource and requires an exact FK visibility scope', () => {
  assert.deepEqual(Object.keys(QA_PUBLIC_CHILD_VISIBILITY_SCOPES).sort(), QA_PUBLIC_CHILD_TABLES.filter((table) => table !== 'offers').sort())
  assert.deepEqual([...QA_PUBLIC_CHILD_TABLES], [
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
})

test('requires every public child table and hides QA parents, discovery results and child rows', () => {
  const verifiedChildTables = [...QA_PUBLIC_CHILD_TABLES]
  const base = {
    businessVisible: false,
    parentHelperExposesQa: false,
    discoveryExposesQa: false,
    visibleChildTables: [],
    verifiedChildTables,
  }

  assert.equal(assertQaFixturesHiddenFromPublic(base), true)

  assert.throws(() => assertQaFixturesHiddenFromPublic({
    ...base,
    businessVisible: true,
  }), /direct table access/)

  assert.throws(() => assertQaFixturesHiddenFromPublic({
    ...base,
    discoveryExposesQa: true,
  }), /discovery RPC/)

  assert.throws(() => assertQaFixturesHiddenFromPublic({
    ...base,
    visibleChildTables: ['comment_likes', 'business_activities'],
  }), /comment_likes, business_activities/)

  assert.throws(() => assertQaFixturesHiddenFromPublic({
    ...base,
    verifiedChildTables: verifiedChildTables.filter((table) => table !== 'comment_likes'),
  }), /comment_likes/)
})

test('fails closed when the database parent visibility helper is missing or permissive', () => {
  assert.throws(() => assertQaFixturesHiddenFromPublic({
    businessVisible: false,
    parentHelperExposesQa: true,
    discoveryExposesQa: false,
    visibleChildTables: [],
  }), /parent-visibility helper/)

  assert.throws(() => assertQaFixturesHiddenFromPublic({
    businessVisible: false,
    discoveryExposesQa: false,
    visibleChildTables: [],
  }), /parent-visibility helper/)
})


test('all staged database visibility guards exclude demo, qa-test and eah-qa-test fixtures', () => {
  const parentMigration = readRepositoryFile('docs/migrations/2026-12-02-public-business-qa-boundary.sql')
  const rpcMigration = readRepositoryFile('docs/migrations/2026-12-02-public-search-definer-hardening.sql')
  for (const [name, sql] of [['parent boundary', parentMigration], ['RPC hardening', rpcMigration]]) {
    const count = (prefix) => (sql.match(new RegExp("NOT ILIKE '" + prefix + "-%'", 'g')) || []).length
    assert.ok(count('demo') > 0, name + ' must filter legacy demo fixtures')
    assert.equal(count('demo'), count('qa-test'), name + ' must apply demo and qa-test filters to the same guards')
    assert.equal(count('demo'), count('eah-qa-test'), name + ' must apply all three fixture filters consistently')
  }
})

test('public fixture pgTAP plan matches the actual assertion count', () => {
  const sql = readRepositoryFile('web/supabase/tests/public-qa-fixture-boundary.test.sql')
  const plan = Number(sql.match(/^\s*SELECT\s+plan\((\d+)\)/im)?.[1])
  const assertionCount = [...sql.matchAll(/^\s*SELECT\s+(?:ok|is|results_eq)\s*\(/gim)].length
  assert.equal(plan, assertionCount)
  assert.equal(plan, 95)
})

test('rejects a backup manifest reached through a symbolic-link parent', () => {
  const backup = createBackupFixture()
  const linkedParent = join(backup.root, 'linked-parent')
  symlinkSync(backup.root, linkedParent, 'dir')
  try {
    assert.throws(
      () => verifyPrelaunchBackupManifest({ manifestPath: join(linkedParent, 'backup', 'manifest.json') }),
      /backup parent must be a private real directory/,
    )
  } finally {
    rmSync(backup.root, { recursive: true, force: true })
  }
})
