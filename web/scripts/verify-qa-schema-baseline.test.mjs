import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import {
  applyQaDefaultAcl,
  applyQaMigrations,
  applyQaSchema,
  EAH_QA_POSTGRES_MAJOR_VERSION,
  EAH_QA_PROJECT_REF,
  validateQaSchemaBaseline,
  verifyQaDefaultAcl,
} from './verify-qa-schema-baseline.mjs';

const SOURCE_COMMIT = 'a'.repeat(40);
const SCHEMA_PATH = 'web/supabase/qa-baseline/schema.sql';
const DEFAULT_ACL_PATH = 'web/supabase/qa-baseline/public-default-acl.sql';
const MIGRATION_PATH = 'web/supabase/migrations/20261222160000_restrict_order_requests_to_validated_server_writes.sql';
const CHAT_LOCK_MIGRATION_PATH = 'web/supabase/migrations/20261224120000_lock_business_parent_during_chat_creation.sql';
const RESTORE_EVIDENCE = 'docs/operations/QA_RESTORE_DRILL_VERIFICATION.md';
const ACL_EVIDENCE = 'docs/operations/QA_DEFAULT_ACL_VERIFICATION.md';
const schemaBytes = Buffer.from('create schema if not exists public;\n');
const defaultAclBytes = Buffer.from('-- fixture QA default ACL SQL\\n');
const migrationBytes = Buffer.from('select 1;\n');
const chatLockMigrationBytes = Buffer.from('select 2;\n');
const REQUIRED_MIGRATION_PATHS = [
  'web/supabase/migrations/20261222160000_restrict_order_requests_to_validated_server_writes.sql',
  'web/supabase/migrations/20261224120000_lock_business_parent_during_chat_creation.sql',
  'web/supabase/migrations/20261224130000_revoke_excess_public_table_browser_privileges.sql',
  'web/supabase/migrations/20261224131000_harden_review_promo_and_referral_rpcs.sql',
  'web/supabase/migrations/20261224132000_business_media_primary_unique_and_revoke_browser_dml.sql',
  'web/supabase/migrations/20261224133000_reconcile_business_owner_link_runtime_marker.sql',
  'web/supabase/migrations/20261224134000_comment_parent_integrity_guard.sql',
  'web/supabase/migrations/20261224134500_restore_reviewed_subscription_and_ad_slot_catalog.sql',
  'web/supabase/migrations/20261224135000_atomic_business_subscription_approval_and_expiry.sql',
];
const REQUIRED_MIGRATION_BYTES = new Map(
  REQUIRED_MIGRATION_PATHS.map((path, index) => [
    path,
    path === MIGRATION_PATH ? migrationBytes
      : path === CHAT_LOCK_MIGRATION_PATH ? chatLockMigrationBytes
        : Buffer.from('select ' + (index + 3) + ';\\n'),
  ]),
);

function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}

function createFixture() {
  const migrationFiles = REQUIRED_MIGRATION_PATHS.map((path) => ({
    path,
    sha256: sha256(REQUIRED_MIGRATION_BYTES.get(path)),
  }));
  const sourceInventory = migrationFiles.map((migration) => ({
    ...migration,
    disposition: 'apply',
  }));
  const manifest = {
    schema_version: 2,
    status: 'VERIFIED',
    project_ref: EAH_QA_PROJECT_REF,
    postgres_major_version: EAH_QA_POSTGRES_MAJOR_VERSION,
    source_commit: SOURCE_COMMIT,
    migration_files: migrationFiles,
    migration_inventory_sha256: sha256(JSON.stringify(migrationFiles)),
    source_inventory: sourceInventory,
    source_inventory_sha256: sha256(JSON.stringify(sourceInventory)),
    schema_file: 'schema.sql',
    schema_sha256: sha256(schemaBytes),
    default_acl_file: 'public-default-acl.sql',
    default_acl_sha256: sha256(defaultAclBytes),
    restore_drill: {
      status: 'VERIFIED',
      target_type: 'REMOTE_DISPOSABLE_POSTGRESQL_17',
      postgres_major_version: EAH_QA_POSTGRES_MAJOR_VERSION,
      verified_at: '2026-12-24T00:00:00.000Z',
      evidence_path: RESTORE_EVIDENCE,
    },
    default_acl_review: {
      status: 'VERIFIED',
      verified_at: '2026-12-24T00:00:00.000Z',
      evidence_path: ACL_EVIDENCE,
    },
  };
  const manifestBytes = Buffer.from(JSON.stringify(manifest, null, 2) + '\n');
  const files = new Map([
    [SCHEMA_PATH, schemaBytes],
    [DEFAULT_ACL_PATH, defaultAclBytes],
    ...REQUIRED_MIGRATION_PATHS.map((path) => [path, REQUIRED_MIGRATION_BYTES.get(path)]),
  ]);

  return {
    manifest,
    manifestBytes,
    projectRef: EAH_QA_PROJECT_REF,
    postgresMajorVersion: EAH_QA_POSTGRES_MAJOR_VERSION,
    expectedManifestSha256: sha256(manifestBytes),
    readFile: (path) => files.get(path),
    evidencePaths: new Set([RESTORE_EVIDENCE, ACL_EVIDENCE]),
    trackedSqlFiles: [...REQUIRED_MIGRATION_PATHS],
    migrationChangesSinceBaseline: [],
  };
}

test('workflow verifies a verified manifest, applies safe table/sequence ACLs, then performs full ACL verification before DDL', () => {
  const workflow = readFileSync(new URL('../../.github/workflows/quality.yml', import.meta.url), 'utf8');
  const job = workflow.slice(
    workflow.indexOf('  rls-tests:'),
    workflow.indexOf('  database-tests-not-configured:'),
  );
  const aclNameStep = job.indexOf('name: Apply pinned QA public table/sequence ACL baseline');
  const aclCommand = job.indexOf('node scripts/verify-qa-schema-baseline.mjs --apply-default-acl');
  const baselineNameStep = job.indexOf('name: Verify live QA default ACLs, canonical schema baseline and recovery evidence (read-only)');
  const baselineCommand = job.indexOf('node scripts/verify-qa-schema-baseline.mjs', aclCommand + 1);
  const schemaStep = job.indexOf('Apply canonical QA schema from the verified manifest');
  const schemaCommand = job.indexOf('node scripts/verify-qa-schema-baseline.mjs --apply-schema');
  const migrationStep = job.indexOf('Apply pinned QA migrations from the verified manifest');
  const migrationCommand = job.indexOf('node scripts/verify-qa-schema-baseline.mjs --apply-migrations');
  const extensionStep = job.indexOf('Enable pgTAP on test database');

  assert.ok(aclNameStep >= 0 && aclCommand > aclNameStep, 'the QA ACL bootstrap must run in its named step');
  assert.ok(baselineNameStep > aclCommand && baselineCommand > baselineNameStep, 'full live ACL verification must follow the guarded bootstrap');
  assert.ok(schemaStep > baselineCommand && schemaCommand > schemaStep, 'the canonical schema must follow full read-only verification');
  assert.ok(migrationStep > schemaCommand && migrationCommand > migrationStep, 'pinned migrations must follow the canonical schema');
  assert.ok(extensionStep > migrationCommand, 'pgTAP must be enabled after schema and migrations');
  assert.match(job.slice(aclNameStep, baselineNameStep), /if: steps\.database_guard\.outputs\.database_available == 'true'/);
  assert.ok(!job.includes('for migration in'), 'the workflow must not keep a second hardcoded SQL list');
});

test('accepts an exact pinned QA schema baseline with restore and ACL evidence', () => {
  const result = validateQaSchemaBaseline(createFixture());
  assert.equal(result.projectRef, EAH_QA_PROJECT_REF);
  assert.equal(result.postgresMajorVersion, 17);
  assert.equal(result.schemaSha256, sha256(schemaBytes));
  assert.equal(result.migrationCount, REQUIRED_MIGRATION_PATHS.length);
});

test('rejects any required QA security migration omitted from the approved manifest', () => {
  for (const requiredPath of REQUIRED_MIGRATION_PATHS) {
    const fixture = createFixture();
    fixture.manifest.migration_files = fixture.manifest.migration_files.filter(
      (migration) => migration.path !== requiredPath,
    );
    fixture.manifest.source_inventory = fixture.manifest.source_inventory.map((source) =>
      source.path === requiredPath
        ? {
            ...source,
            disposition: 'historical_one_off',
            reason: 'Required QA security migration must remain in the verified bootstrap apply inventory.',
          }
        : source,
    );
    fixture.manifest.source_inventory_sha256 = sha256(JSON.stringify(fixture.manifest.source_inventory));
    fixture.manifest.migration_inventory_sha256 = sha256(JSON.stringify(fixture.manifest.migration_files));
    fixture.manifestBytes = Buffer.from(JSON.stringify(fixture.manifest, null, 2) + '\\n');
    fixture.expectedManifestSha256 = sha256(fixture.manifestBytes);

    assert.throws(
      () => validateQaSchemaBaseline(fixture),
      /missing required security migration/,
      requiredPath,
    );
  }
});

test('rejects an absent manifest', () => {
  assert.throws(() => validateQaSchemaBaseline({}), /manifest is missing or invalid/);
});

test('rejects a NOT_READY baseline', () => {
  const fixture = createFixture();
  fixture.manifest.status = 'NOT_READY';
  assert.throws(() => validateQaSchemaBaseline(fixture), /NOT_READY/);
});

test('rejects any project other than the exact isolated EAH QA project', () => {
  const fixture = createFixture();
  fixture.projectRef = 'abcdefghijabcdefghij';
  assert.throws(() => validateQaSchemaBaseline(fixture), /exact isolated EAH QA project/);
});

test('rejects a non-PostgreSQL-17 target or baseline', () => {
  const fixture = createFixture();
  fixture.postgresMajorVersion = 16;
  assert.throws(() => validateQaSchemaBaseline(fixture), /requires PostgreSQL 17/);
});

test('requires a verified remote disposable PostgreSQL 17 restore drill', () => {
  const fixture = createFixture();
  fixture.manifest.restore_drill.status = 'NOT_VERIFIED';
  assert.throws(() => validateQaSchemaBaseline(fixture), /restore drill must be VERIFIED/);
});

test('requires a verified QA default ACL review', () => {
  const fixture = createFixture();
  fixture.manifest.default_acl_review.status = 'NOT_VERIFIED';
  assert.throws(() => validateQaSchemaBaseline(fixture), /default ACL review must be VERIFIED/);
});

test('rejects an unpinned public default ACL bootstrap SQL file', () => {
  const fixture = createFixture();
  fixture.manifest.default_acl_sha256 = null;
  fixture.manifestBytes = Buffer.from(JSON.stringify(fixture.manifest, null, 2) + '\\n');
  fixture.expectedManifestSha256 = sha256(fixture.manifestBytes);
  assert.throws(() => validateQaSchemaBaseline(fixture), /must pin the public default ACL bootstrap SQL/);
});

test('rejects public default ACL bootstrap SQL whose contents differ from the manifest pin', () => {
  const fixture = createFixture();
  const originalRead = fixture.readFile;
  fixture.readFile = (path) => path === DEFAULT_ACL_PATH ? Buffer.from('changed ACL SQL') : originalRead(path);
  assert.throws(() => validateQaSchemaBaseline(fixture), /does not match the manifest SHA-256/);
});

test('rejects a missing external manifest hash pin', () => {
  const fixture = createFixture();
  fixture.expectedManifestSha256 = '';
  assert.throws(() => validateQaSchemaBaseline(fixture), /does not pin the reviewed manifest/);
});

test('rejects manifest changes that are not reflected in the external hash pin', () => {
  const fixture = createFixture();
  fixture.manifest.source_commit = 'b'.repeat(40);
  fixture.manifestBytes = Buffer.from(JSON.stringify(fixture.manifest, null, 2) + '\n');
  assert.throws(() => validateQaSchemaBaseline(fixture), /does not pin the reviewed manifest/);
});

test('rejects schema bytes that differ from the manifest hash', () => {
  const fixture = createFixture();
  fixture.readFile = (path) => {
    if (path === SCHEMA_PATH) return Buffer.from('changed schema');
    if (REQUIRED_MIGRATION_BYTES.has(path)) return REQUIRED_MIGRATION_BYTES.get(path);
    if (path === DEFAULT_ACL_PATH) return defaultAclBytes;
    return undefined;
  };
  assert.throws(() => validateQaSchemaBaseline(fixture), /does not match the manifest SHA-256/);
});

test('rejects a migration file whose contents changed after baseline creation', () => {
  const fixture = createFixture();
  fixture.readFile = (path) => {
    if (path === MIGRATION_PATH) return Buffer.from('changed migration');
    if (REQUIRED_MIGRATION_BYTES.has(path)) return REQUIRED_MIGRATION_BYTES.get(path);
    if (path === SCHEMA_PATH) return schemaBytes;
    if (path === DEFAULT_ACL_PATH) return defaultAclBytes;
    return undefined;
  };
  assert.throws(() => validateQaSchemaBaseline(fixture), /changed after inventory/);
});

test('rejects a tampered migration inventory digest', () => {
  const fixture = createFixture();
  fixture.manifest.migration_inventory_sha256 = '0'.repeat(64);
  assert.throws(() => validateQaSchemaBaseline(fixture), /inventory digest does not match/);
});

test('rejects path traversal in migration inventory entries', () => {
  const fixture = createFixture();
  fixture.manifest.migration_files[0].path = '../../production.sql';
  assert.throws(() => validateQaSchemaBaseline(fixture), /invalid path or SHA-256/);
});

test('requires complete classification of every tracked migration-path SQL file', () => {
  const fixture = createFixture();
  fixture.trackedSqlFiles = [MIGRATION_PATH, 'docs/migrations/legacy.sql'];
  assert.throws(() => validateQaSchemaBaseline(fixture), /does not cover every tracked/);
});

test('requires a reason for every source SQL file excluded from the bootstrap', () => {
  const fixture = createFixture();
  const excludedPath = 'docs/migrations/legacy.sql';
  const excludedBytes = Buffer.from('select 2;\\n');
  fixture.manifest.source_inventory.push({
    path: excludedPath,
    sha256: sha256(excludedBytes),
    disposition: 'historical_one_off',
    reason: 'Legacy one-off operation retained for historical traceability.',
  });
  fixture.manifest.source_inventory.sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
  fixture.manifest.source_inventory_sha256 = sha256(JSON.stringify(fixture.manifest.source_inventory));
  fixture.manifestBytes = Buffer.from(JSON.stringify(fixture.manifest, null, 2) + '\\n');
  fixture.expectedManifestSha256 = sha256(fixture.manifestBytes);
  fixture.trackedSqlFiles = [MIGRATION_PATH, excludedPath];
  const originalRead = fixture.readFile;
  fixture.readFile = (path) => path === excludedPath ? excludedBytes : originalRead(path);
  delete fixture.manifest.source_inventory.find((entry) => entry.disposition === 'historical_one_off').reason;
  fixture.manifest.source_inventory_sha256 = sha256(JSON.stringify(fixture.manifest.source_inventory));
  fixture.manifestBytes = Buffer.from(JSON.stringify(fixture.manifest, null, 2) + '\\n');
  fixture.expectedManifestSha256 = sha256(fixture.manifestBytes);
  assert.throws(() => validateQaSchemaBaseline(fixture), /documented classification reason/);
});

test('requires every source file marked apply to appear in the ordered bootstrap list', () => {
  const fixture = createFixture();
  const secondPath = 'docs/migrations/second.sql';
  const secondBytes = Buffer.from('select 3;\\n');
  fixture.manifest.source_inventory.push({
    path: secondPath,
    sha256: sha256(secondBytes),
    disposition: 'apply',
  });
  fixture.manifest.source_inventory.sort((a, b) => a.path.localeCompare(b.path));
  fixture.manifest.source_inventory_sha256 = sha256(JSON.stringify(fixture.manifest.source_inventory));
  fixture.manifestBytes = Buffer.from(JSON.stringify(fixture.manifest, null, 2) + '\\n');
  fixture.expectedManifestSha256 = sha256(fixture.manifestBytes);
  fixture.trackedSqlFiles = [...REQUIRED_MIGRATION_PATHS, secondPath];
  const originalRead = fixture.readFile;
  fixture.readFile = (path) => path === secondPath ? secondBytes : originalRead(path);
  assert.throws(() => validateQaSchemaBaseline(fixture), /omits a source file classified as apply/);
});

test('rejects a source SQL file whose bytes differ from its classified hash', () => {
  const fixture = createFixture();
  fixture.readFile = (path) => {
    if (path === MIGRATION_PATH) return Buffer.from('changed source');
    if (REQUIRED_MIGRATION_BYTES.has(path)) return REQUIRED_MIGRATION_BYTES.get(path);
    if (path === SCHEMA_PATH) return schemaBytes;
    if (path === DEFAULT_ACL_PATH) return defaultAclBytes;
    return undefined;
  };
  assert.throws(() => validateQaSchemaBaseline(fixture), /changed after inventory/);
});

test('rejects migration source changes after the recorded baseline commit', () => {
  const fixture = createFixture();
  fixture.migrationChangesSinceBaseline = ['web/supabase/migrations/20261225000000_new_policy.sql'];
  assert.throws(() => validateQaSchemaBaseline(fixture), /Migration source changed after the QA baseline commit/);
});

test('requires tracked restore and ACL evidence files', () => {
  const fixture = createFixture();
  fixture.evidencePaths = new Set([RESTORE_EVIDENCE]);
  assert.throws(() => validateQaSchemaBaseline(fixture), /evidence file is missing/);
});

test('rejects unsafe table, sequence and function defaults for browser roles, PUBLIC and inherited roles', () => {
  for (const row of [
    'public|table|anon|DELETE,INSERT,SELECT',
    'public|table|authenticated|UPDATE',
    'public|table|PUBLIC|SELECT',
    '<global>|sequence|anon|SELECT,UPDATE,USAGE',
    'public|sequence|authenticated|USAGE',
    'public|function|PUBLIC|EXECUTE',
    'public|function|qa_browser_parent|EXECUTE',
  ]) {
    assert.throws(
      () => verifyQaDefaultAcl({
        databaseUrl: 'postgresql://qa.example.invalid/database',
        runPsql: () => ({ status: 0, error: null, stdout: row }),
      }),
      /Unsafe postgres-owned/,
    );
  }
});

test('checks PostgreSQL implicit PUBLIC EXECUTE and inherited role memberships', () => {
  let query = '';
  verifyQaDefaultAcl({
    databaseUrl: 'postgresql://qa.example.invalid/database',
    runPsql: (command, args) => {
      query = args[args.indexOf('--command') + 1];
      return { status: 0, error: null, stdout: '' };
    },
  });

  assert.ok(query.includes("'<global>|function|PUBLIC|EXECUTE'"));
  assert.ok(query.includes("global_function_acl.defaclobjtype = 'f'"));
  assert.ok(query.includes('global_function_acl.defaclnamespace = 0'));
  assert.ok(query.includes('NOT EXISTS'));
  assert.ok(query.includes("pg_has_role('anon', grantee_role_oid, 'USAGE')"));
  assert.ok(query.includes("pg_has_role('authenticated', grantee_role_oid, 'USAGE')"));
});

test('accepts clean browser-facing defaults without restricting the server-only service role', () => {
  const calls = [];
  const result = verifyQaDefaultAcl({
    databaseUrl: 'postgresql://qa.example.invalid/database',
    runPsql: (command, args, options) => {
      calls.push({ command, args, options });
      return { status: 0, error: null, stdout: '' };
    },
  });

  assert.deepEqual(result, { safe: true });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].command, 'psql');
  assert.ok(calls[0].args.includes('--no-psqlrc'));
  assert.ok(calls[0].args.includes('--tuples-only'));
  assert.ok(calls[0].args.includes('--set=ON_ERROR_STOP=1'));
  assert.ok(calls[0].args.includes('--command'));
  assert.equal(calls[0].args[calls[0].args.indexOf('--dbname') + 1], 'postgresql://qa.example.invalid/database');
  assert.equal(calls[0].options.encoding, 'utf8');
  const aclQuery = calls[0].args[calls[0].args.indexOf('--command') + 1];
  assert.ok(aclQuery.includes("owner_role.rolname = 'postgres'"));
  assert.ok(!aclQuery.includes("grantee_role.rolname IN ('anon', 'authenticated')"));
  assert.ok(!aclQuery.includes("'service_role'"));
});

test('function-only ACL preflight ignores tables/sequences but checks implicit PUBLIC EXECUTE', () => {
  let query = '';
  verifyQaDefaultAcl({
    databaseUrl: 'postgresql://qa.example.invalid/database',
    objectTypes: ['f'],
    runPsql: (_command, args) => {
      query = args[args.indexOf('--command') + 1];
      return { status: 0, error: null, stdout: '' };
    },
  });
  assert.ok(query.includes("default_acl.defaclobjtype IN ('f')"));
  assert.ok(query.includes("OR default_acl.defaclobjtype = 'f'"));
  assert.ok(query.includes("'<global>|function|PUBLIC|EXECUTE'"));
  assert.ok(!query.includes("default_acl.defaclobjtype IN ('r', 'S', 'f')"));
});

test('blocks function-only ACL preflight when a browser role has postgres-owned Storage defaults', () => {
  let query = '';
  assert.throws(
    () => verifyQaDefaultAcl({
      databaseUrl: 'postgresql://qa.example.invalid/database',
      objectTypes: ['f'],
      runPsql: (_command, args) => {
        query = args[args.indexOf('--command') + 1];
        return {
          status: 0,
          error: null,
          stdout: 'storage|function|anon|EXECUTE',
        };
      },
    }),
    /Unsafe postgres-owned/,
  );

  // Function defaults are intentionally checked across schemas before the
  // public table/sequence bootstrap, including Supabase-managed Storage.
  assert.ok(query.includes("OR default_acl.defaclobjtype = 'f'"));
});

test('rejects unsupported default ACL object-type filters before psql', () => {
  let called = false;
  assert.throws(() => verifyQaDefaultAcl({
    databaseUrl: 'postgresql://qa.example.invalid/database',
    objectTypes: ['r', 'x'],
    runPsql: () => {
      called = true;
      return { status: 0, error: null, stdout: '' };
    },
  }), /unsupported object type filter/);
  assert.equal(called, false);
});

test('rejects Production as the ACL bootstrap target before any psql write', () => {
  let called = false;
  assert.throws(() => applyQaDefaultAcl({
    databaseUrl: 'postgresql://postgres.placeholder@db.npmpiivmdksdirrumbmt.supabase.co:5432/postgres',
    runPsql: () => {
      called = true;
      return { status: 0, error: null, stdout: '' };
    },
  }), /does not match EAH_QA_ALLOWED_PROJECT_REF/);
  assert.equal(called, false);
});

test('rejects the current NOT_READY QA manifest before any psql write', () => {
  let called = false;
  assert.throws(() => applyQaDefaultAcl({
    databaseUrl: 'postgresql://postgres.placeholder@db.qtuiklyvlboazwcgyvoz.supabase.co:5432/postgres',
    runPsql: () => {
      called = true;
      return { status: 0, error: null, stdout: '' };
    },
  }), /NOT_READY/);
  assert.equal(called, false);
});

test('fails closed when the live default ACL query cannot be read', () => {
  assert.throws(
    () => verifyQaDefaultAcl({
      databaseUrl: 'postgresql://qa.example.invalid/database',
      runPsql: () => ({ status: 1, error: null, stdout: '' }),
    }),
    /Could not verify live PostgreSQL default ACLs/,
  );
});

test('applies the fixed canonical QA schema path with psql failure-on-error', () => {
  const calls = [];
  applyQaSchema({
    databaseUrl: 'postgresql://qa.example.invalid/database',
    runPsql: (command, args, options) => {
      calls.push({ command, args, options });
      return { status: 0, error: null };
    },
  });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].command, 'psql');
  assert.ok(calls[0].args.includes('--no-psqlrc'));
  assert.ok(calls[0].args.includes('--set=ON_ERROR_STOP=1'));
  assert.equal(calls[0].args[calls[0].args.indexOf('--file') + 1].split('/').slice(-1)[0], 'schema.sql');
  assert.ok(calls[0].options.cwd && calls[0].options.stdio === 'inherit');
});

test('stops when the canonical QA schema application fails', () => {
  let calls = 0;
  assert.throws(() => applyQaSchema({
    databaseUrl: 'postgresql://qa.example.invalid/database',
    runPsql: () => {
      calls += 1;
      return { status: 1, error: null };
    },
  }), /Failed to apply the canonical QA schema baseline/);
  assert.equal(calls, 1);
});

test('applies migrations in the exact pinned manifest order without shell interpolation', () => {
  const calls = [];
  const migrations = [
    { path: 'docs/migrations/20261029000000_first.sql' },
    ...REQUIRED_MIGRATION_PATHS.map((path) => ({ path })),
  ];

  applyQaMigrations({
    databaseUrl: 'postgresql://qa.example.invalid/database',
    migrations,
    runPsql: (command, args, options) => {
      calls.push({ command, args, options });
      return { status: 0, error: null };
    },
  });

  assert.equal(calls.length, REQUIRED_MIGRATION_PATHS.length + 1);
  assert.deepEqual(calls.map(({ command }) => command), Array(REQUIRED_MIGRATION_PATHS.length + 1).fill('psql'));
  assert.deepEqual(calls.map(({ args }) => args[args.indexOf('--file') + 1].split('/').slice(-1)[0]), [
    '20261029000000_first.sql',
    ...REQUIRED_MIGRATION_PATHS.map((path) => path.split('/').slice(-1)[0]),
  ]);
  assert.ok(calls.every(({ args }) => args.includes('--no-psqlrc')));
  assert.ok(calls.every(({ args }) => args.includes('--set=ON_ERROR_STOP=1')));
  assert.ok(calls.every(({ options }) => options.cwd && options.stdio === 'inherit'));
});

test('stops immediately when a pinned QA migration fails', () => {
  let calls = 0;
  assert.throws(() => applyQaMigrations({
    databaseUrl: 'postgresql://qa.example.invalid/database',
    migrations: [{ path: MIGRATION_PATH }, { path: 'docs/migrations/second.sql' }],
    runPsql: () => {
      calls += 1;
      return { status: 1, error: null };
    },
  }), /Failed to apply the pinned QA migration/);
  assert.equal(calls, 1);
});

test('rejects unsafe migration paths before invoking psql', () => {
  let calls = 0;
  assert.throws(() => applyQaMigrations({
    databaseUrl: 'postgresql://qa.example.invalid/database',
    migrations: [{ path: '../../production.sql' }],
    runPsql: () => {
      calls += 1;
      return { status: 0, error: null };
    },
  }), /unsafe migration path/);
  assert.equal(calls, 0);
});
