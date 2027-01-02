import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { chmodSync, mkdtempSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'

import {
  CATALOG_SNAPSHOT_SQL,
  compareCatalogSnapshots,
  getComparableExtensionSnapshot,
  getDisabledRlsRelations,
  getExtensionPreparationStatements,
  getSchemaOnlyExportFiles,
  getTargetPreparationStatements,
  getUnsupportedCatalogFeatures,
  getUnsupportedDatabaseRoles,
  isSupabasePlatformBaseline,
  isVaultDependencyFree,
  validateEphemeralTargetUrl,
  validateRestoreWorkspacePath,
  validateQaSecurityDrillPlan,
  verifySchemaExportFile,
  readRegularFileNoFollow,
  ensurePrivateDirectory,
  QA_SECURITY_DRILL_MIGRATIONS,
  QA_SECURITY_DRILL_TESTS,
} from './qa-restore-drill.mjs'

const targetUrl =
  'postgresql://supabase_admin:restore-only-local@127.0.0.1:5432/eah_restore?sslmode=disable'

const webDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '..')

test('allows only the three reviewed migrations and read-only pgTAP test files', () => {
  assert.deepEqual(validateQaSecurityDrillPlan(), {
    migrations: [
      'supabase/migrations/20261211121000_scope_branch_and_location_reads_to_public_businesses.sql',
      'supabase/migrations/20261231120000_enable_rls_private_phone_search_hmac_keys.sql',
      'supabase/migrations/20261231140000_harden_public_table_and_sequence_privileges.sql',
    ],
    tests: [
      'supabase/tests/phone-search-privacy.test.sql',
      'supabase/tests/public-table-acl-hardening.test.sql',
    ],
  })
  assert.throws(
    () =>
      validateQaSecurityDrillPlan(['supabase/migrations/unreviewed.sql'], QA_SECURITY_DRILL_TESTS),
    /only the three reviewed/,
  )
  assert.throws(
    () =>
      validateQaSecurityDrillPlan(QA_SECURITY_DRILL_MIGRATIONS, ['supabase/tests/unreviewed.sql']),
    /only the reviewed, read-only/,
  )
})

test('allows cleanup only for a dedicated private restore workspace', () => {
  const tempRoot = '/tmp/runner-temp'
  const workspace = tempRoot + '/eah-qa-restore-drill'

  assert.equal(validateRestoreWorkspacePath(workspace, [tempRoot]), workspace)
  const checkoutWorkspace = join(webDirectory, '.eah-qa-restore-drill')
  assert.equal(validateRestoreWorkspacePath(checkoutWorkspace), checkoutWorkspace)
  assert.throws(
    () => validateRestoreWorkspacePath('/tmp/eah-qa-restore-drill'),
    /outside the dedicated temporary drill directory/,
  )
  assert.equal(
    validateRestoreWorkspacePath(tempRoot + '/eah-qa-restore-drill-random', [tempRoot]),
    tempRoot + '/eah-qa-restore-drill-random',
  )
  for (const unsafe of [
    tempRoot,
    '/tmp/unrelated-directory',
    tempRoot + '/eah-qa-restore-drill/nested',
    tempRoot + '/../outside',
  ]) {
    assert.throws(
      () => validateRestoreWorkspacePath(unsafe, [tempRoot]),
      /outside the dedicated temporary drill directory/,
    )
  }
})

test('rejects catalog features that this schema comparison does not model', () => {
  const empty = {
    inheritance_edges: 0,
    partitioned_relations: 0,
    domain_types: 0,
    range_types: 0,
    standalone_composite_types: 0,
    custom_base_types: 0,
    custom_collations: 0,
    custom_operators: 0,
    custom_opclasses: 0,
    extended_statistics: 0,
    foreign_tables: 0,
  }
  assert.deepEqual(getUnsupportedCatalogFeatures(empty), [])
  assert.deepEqual(
    getUnsupportedCatalogFeatures({ ...empty, partitioned_relations: 1, foreign_tables: 2 }),
    ['partitioned_relations', 'foreign_tables'],
  )
  assert.throws(
    () => getUnsupportedCatalogFeatures({ ...empty, custom_opclasses: -1 }),
    /catalog feature inventory is invalid/,
  )
  assert.throws(
    () => getUnsupportedCatalogFeatures({ inheritance_edges: 0 }),
    /catalog feature inventory is invalid/,
  )
})

test('fails closed when application objects depend on excluded Vault schemas', () => {
  assert.equal(
    isVaultDependencyFree({
      routines: 0,
      views: 0,
      policies: 0,
      triggers: 0,
    }),
    true,
  )
  assert.equal(
    isVaultDependencyFree({
      routines: 1,
      views: 0,
      policies: 0,
      triggers: 0,
    }),
    false,
  )
  assert.equal(
    isVaultDependencyFree({
      routines: 0,
      views: 1,
      policies: 0,
      triggers: 0,
    }),
    false,
  )
  assert.equal(
    isVaultDependencyFree({
      routines: 0,
      views: 0,
      policies: 1,
      triggers: 0,
    }),
    false,
  )
  assert.equal(
    isVaultDependencyFree({
      routines: 0,
      views: 0,
      policies: 0,
      triggers: 1,
    }),
    false,
  )
  assert.throws(() => isVaultDependencyFree({ routines: 0 }), /dependency inventory is invalid/)
})

test('fails closed when a schema dump would reference custom roles that are not exported', () => {
  const platformRoles = [
    'anon',
    'authenticated',
    'authenticator',
    'dashboard_user',
    'pgbouncer',
    'postgres',
    'service_role',
    'pgtle_admin',
    'pg_monitor',
    'supabase_auth_admin',
    'pgsodium_keyholder',
  ]
  assert.deepEqual(getUnsupportedDatabaseRoles(platformRoles), [])
  assert.deepEqual(
    getUnsupportedDatabaseRoles([...platformRoles, 'eah_custom_writer', 'eah_audit_reader']),
    ['eah_audit_reader', 'eah_custom_writer'],
  )
  assert.throws(() => getUnsupportedDatabaseRoles(['', 42]), /role inventory is invalid/)
})

test('accepts only the fixed loopback disposable PostgreSQL target', () => {
  assert.equal(validateEphemeralTargetUrl(targetUrl).hostname, '127.0.0.1')

  for (const unsafe of [
    'postgresql://postgres:password@db.npmpiivmdksdirrumbmt.supabase.co:5432/postgres?sslmode=require',
    'postgresql://postgres:password@db.qtuiklyvlboazwcgyvoz.supabase.co:5432/postgres?sslmode=require',
    targetUrl.replace('127.0.0.1', '0.0.0.0'),
    targetUrl.replace('5432', '6543'),
    targetUrl.replace('eah_restore', 'postgres'),
    targetUrl.replace('supabase_admin', 'postgres'),
    targetUrl.replace('restore-only-local', 'another-password'),
    targetUrl.replace('sslmode=disable', 'sslmode=require'),
  ]) {
    assert.throws(() => validateEphemeralTargetUrl(unsafe), /Refusing restore/)
  }
})

test('catalog snapshot compares only restorable postgres default ACLs', () => {
  assert.match(CATALOG_SNAPSHOT_SQL, /WHERE owner\.rolname = 'postgres'/)
  assert.doesNotMatch(CATALOG_SNAPSHOT_SQL, /owner\.rolname IN \('postgres', 'supabase_admin'\)/)
})

test('prepares missing QA application extensions with their exact owner and excludes platform Vault state', () => {
  const source = [
    ['fuzzystrmatch', '1.2', 'extensions', 'supabase_admin'],
    ['pg_stat_statements', '1.11', 'extensions', 'postgres'],
    ['pgcrypto', '1.3', 'extensions', 'postgres'],
    ['pgtap', '1.3.3', 'extensions', 'supabase_admin'],
    ['plpgsql', '1.0', 'pg_catalog', 'supabase_admin'],
    ['supabase_vault', '0.3.2', 'vault', 'supabase_admin'],
    ['uuid-ossp', '1.1', 'extensions', 'postgres'],
  ]
  const target = [
    ['pg_stat_statements', '1.11', 'extensions', 'postgres'],
    ['pgcrypto', '1.3', 'extensions', 'postgres'],
    ['plpgsql', '1.0', 'pg_catalog', 'supabase_admin'],
    ['uuid-ossp', '1.1', 'extensions', 'postgres'],
  ]

  assert.deepEqual(getExtensionPreparationStatements(source, target), [
    'SET ROLE "supabase_admin"',
    'CREATE EXTENSION IF NOT EXISTS "fuzzystrmatch" WITH SCHEMA "extensions" VERSION \'1.2\'',
    'RESET ROLE',
    'SET ROLE "supabase_admin"',
    'CREATE EXTENSION IF NOT EXISTS "pgtap" WITH SCHEMA "extensions" VERSION \'1.3.3\'',
    'RESET ROLE',
  ])
  assert.deepEqual(getComparableExtensionSnapshot(source), [
    ['fuzzystrmatch', '1.2', 'extensions', 'supabase_admin'],
    ['pg_stat_statements', '1.11', 'extensions', 'postgres'],
    ['pgcrypto', '1.3', 'extensions', 'postgres'],
    ['pgtap', '1.3.3', 'extensions', 'supabase_admin'],
    ['uuid-ossp', '1.1', 'extensions', 'postgres'],
  ])
})

test('fails closed on extension version, owner, schema drift, or invalid inventories', () => {
  const source = [['pgtap', '1.3.3', 'extensions', 'supabase_admin']]

  assert.throws(
    () =>
      getExtensionPreparationStatements(source, [
        ['pgtap', '1.3.2', 'extensions', 'supabase_admin'],
      ]),
    /Refusing extension version, relocation or ownership drift/,
  )
  assert.throws(
    () => getExtensionPreparationStatements(source, [['pgtap', '1.3.3', 'extensions', 'postgres']]),
    /Refusing extension version, relocation or ownership drift/,
  )
  for (const unsupportedSchema of ['public', 'vault', 'private']) {
    assert.throws(
      () =>
        getExtensionPreparationStatements(
          [['custom_ext', '1.0', unsupportedSchema, 'supabase_admin']],
          [],
        ),
      /unsupported schema/,
    )
  }
  assert.throws(
    () =>
      getExtensionPreparationStatements([['bad;drop', '1.0', 'extensions', 'supabase_admin']], []),
    /inventory row is invalid/,
  )
  assert.throws(
    () =>
      getExtensionPreparationStatements(
        [['custom_ext', '1.0', 'extensions', 'eah_custom_role']],
        [],
      ),
    /inventory row is invalid/,
  )
})

test('requires the official Supabase platform schemas and an empty Auth users table', () => {
  const baseline = {
    authUsersTable: true,
    authUidFunction: true,
    storageSchema: true,
    authUsersEmpty: true,
    roles: ['anon', 'authenticated', 'service_role'],
  }
  assert.equal(isSupabasePlatformBaseline(baseline), true)
  assert.equal(isSupabasePlatformBaseline({ ...baseline, authUsersEmpty: false }), false)
  assert.equal(isSupabasePlatformBaseline({ ...baseline, authUidFunction: false }), false)
  assert.equal(isSupabasePlatformBaseline({ ...baseline, roles: ['anon', 'authenticated'] }), false)
})

test('drops the private template schema for Supabase idempotent schema declarations', () => {
  for (const schemaDeclaration of [
    'CREATE SCHEMA private;',
    'CREATE SCHEMA "private";',
    'CREATE SCHEMA IF NOT EXISTS private;',
    'CREATE SCHEMA IF NOT EXISTS "private";',
  ]) {
    assert.ok(
      getTargetPreparationStatements(schemaDeclaration).includes(
        'DROP SCHEMA IF EXISTS private CASCADE',
      ),
      `expected restore preparation to drop private schema for: ${schemaDeclaration}`,
    )
  }
})

test('clears inherited postgres API-role defaults only on the disposable target before schema restore', () => {
  const statements = getTargetPreparationStatements(
    'CREATE SCHEMA public;\\nCREATE SCHEMA private;\\nCREATE PUBLICATION supabase_realtime;',
  )

  assert.deepEqual(statements.slice(0, 3), [
    'ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated, service_role',
    'ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM anon, authenticated, service_role',
    'ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon, authenticated, service_role',
  ])
  assert.equal(
    statements.some((statement) => statement.includes('FOR ROLE supabase_admin')),
    false,
  )
  assert.ok(statements.includes('DROP TABLE IF EXISTS public.schema_migrations'))
  assert.equal(
    statements.some((statement) => statement === 'DROP SCHEMA IF EXISTS public CASCADE'),
    false,
  )
  assert.ok(statements.includes('DROP SCHEMA IF EXISTS private CASCADE'))

  const templatePreserved = getTargetPreparationStatements('CREATE TABLE public.example (id uuid);')
  assert.ok(templatePreserved.includes('DROP TABLE IF EXISTS public.schema_migrations'))
  assert.equal(
    templatePreserved.some((statement) => statement === 'DROP SCHEMA IF EXISTS public CASCADE'),
    false,
  )
  assert.ok(statements.includes('DROP PUBLICATION IF EXISTS supabase_realtime'))
  assert.throws(() => getTargetPreparationStatements(''), /schema SQL is required/)
})

test('accepts only one checksummed schema file and rejects role/data dumps', () => {
  const files = [{ name: 'schema.sql', bytes: 123, sha256: 'a'.repeat(64) }]
  assert.deepEqual(getSchemaOnlyExportFiles(files), files)

  assert.throws(
    () =>
      getSchemaOnlyExportFiles([...files, { name: 'data.sql', bytes: 1, sha256: 'b'.repeat(64) }]),
    /only one/,
  )
  assert.throws(
    () => getSchemaOnlyExportFiles([{ name: 'roles.sql', bytes: 1, sha256: 'b'.repeat(64) }]),
    /only one/,
  )
  assert.throws(
    () => getSchemaOnlyExportFiles([{ name: 'schema.sql', bytes: 0, sha256: 'a'.repeat(64) }]),
    /non-empty/,
  )
})

test('reads approved SQL files through one no-follow descriptor', () => {
  const directory = mkdtempSync(join(webDirectory, '.eah-qa-restore-drill-test-sql-read-'))
  const sourcePath = join(directory, 'migration.sql')
  const linkPath = join(directory, 'migration-link.sql')
  const contents = 'SELECT 1;\\n'

  try {
    writeFileSync(sourcePath, contents, { mode: 0o600 })
    assert.equal(readRegularFileNoFollow(sourcePath, 'test SQL'), contents)

    symlinkSync(sourcePath, linkPath)
    assert.throws(() => readRegularFileNoFollow(linkPath, 'test SQL'), /could not be opened safely/)
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})

test('secures the opened restore directory descriptor and rejects symlink directories', () => {
  const directory = mkdtempSync(join(webDirectory, '.eah-qa-restore-drill-test-dir-check-'))
  const linkPath = join(directory, 'directory-link')
  try {
    chmodSync(directory, 0o755)
    assert.doesNotThrow(() => ensurePrivateDirectory(directory))
    assert.equal(statSync(directory).mode & 0o777, 0o700)

    symlinkSync(directory, linkPath)
    assert.throws(() => ensurePrivateDirectory(linkPath), /non-symlink directory/)
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})

test('verifies a schema export through one no-follow file descriptor', () => {
  const directory = mkdtempSync(join(webDirectory, '.eah-qa-restore-drill-test-export-check-'))
  const schemaPath = join(directory, 'schema.sql')
  const linkPath = join(directory, 'schema-link.sql')
  const content = '-- safe schema fixture\\n'
  const bytes = Buffer.from(content)
  const file = {
    bytes: bytes.length,
    sha256: createHash('sha256').update(bytes).digest('hex'),
  }

  try {
    writeFileSync(schemaPath, bytes, { mode: 0o600 })
    assert.doesNotThrow(() => verifySchemaExportFile(file, schemaPath))

    symlinkSync(schemaPath, linkPath)
    assert.throws(() => verifySchemaExportFile(file, linkPath), /could not be opened safely/)
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})

test('identifies relations with RLS disabled without altering them', () => {
  const snapshot = {
    relations: [
      ['public', 'businesses', 'r', 'p', false, true, false],
      ['private', 'phone_search_hmac_keys', 'r', 'p', false, false, false],
      ['public', 'businesses_view', 'v', 'p', false, false, false],
    ],
  }
  assert.deepEqual(getDisabledRlsRelations(snapshot), ['private.phone_search_hmac_keys'])
})

test('compares schema catalog arrays and reports only differing categories', () => {
  const source = {
    object_owners: [
      ['schema', 'public', '', 'postgres'],
      ['relation', 'public', 'businesses:r', 'postgres'],
      ['routine', 'public', 'search_businesses():f', 'postgres'],
    ],
    relations: [['public', 'businesses', 'r', 'p', false, true, false]],
    columns: [['public', 'businesses', 1, 'id']],
    policies: [['public', 'businesses', 'businesses_public_select']],
    column_acls: [['public', 'businesses', 2, 'slug', 'anon', 'SELECT', false]],
    type_acls: [['public', 'business_type', 'authenticated', 'USAGE', false]],
    sequence_ownership: [['public', 'businesses_id_seq', 'public', 'businesses', 1, 'a']],
    routines: [['public', 'search_businesses']],
  }
  source.extensions = [
    ['custom_a', '1.0', 'extensions', 'supabase_admin'],
    ['plpgsql', '1.0', 'pg_catalog', 'supabase_admin'],
    ['supabase_vault', '0.3.2', 'vault', 'supabase_admin'],
  ]
  const equal = compareCatalogSnapshots(source, structuredClone(source))
  assert.equal(equal.equal, true)
  assert.deepEqual(equal.differences, [])
  assert.equal(equal.sourceCounts.extensions, 1)
  assert.equal(equal.restoredCounts.extensions, 1)

  const restored = structuredClone(source)
  restored.object_owners[1][3] = 'another_owner'
  restored.policies[0][2] = 'wrong_policy'
  restored.column_acls[0][5] = 'UPDATE'
  restored.type_acls[0][3] = 'USAGE_INVALID'
  restored.sequence_ownership[0][4] = 2
  restored.routines = []
  const different = compareCatalogSnapshots(source, restored)
  assert.equal(different.equal, false)
  assert.deepEqual(different.differences, [
    'object_owners',
    'policies',
    'routines',
    'sequence_ownership',
    'column_acls',
    'type_acls',
  ])
})
