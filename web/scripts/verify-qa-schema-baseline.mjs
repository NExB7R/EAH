import { createHash } from 'node:crypto';
import { lstatSync, readFileSync } from 'node:fs';
import { dirname, isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

import { validateQaDatabaseTarget } from './verify-qa-db-target.mjs';

export const EAH_QA_PROJECT_REF = 'qtuiklyvlboazwcgyvoz';
export const EAH_QA_POSTGRES_MAJOR_VERSION = 17;

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const SOURCE_PREFIXES = ['docs/migrations/', 'web/supabase/migrations/'];
const EVIDENCE_PREFIX = 'docs/operations/';
const SHA256 = /^[a-f0-9]{64}$/;
const COMMIT_SHA = /^[a-f0-9]{40}$/;
const DEFAULT_ACL_FILE = 'web/supabase/qa-baseline/public-default-acl.sql';
const SOURCE_DISPOSITIONS = new Set(['apply', 'historical_one_off', 'retired_stub', 'superseded', 'non_schema', 'not_applicable']);
const REQUIRED_QA_MIGRATIONS = [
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

function digest(value) {
  return createHash('sha256').update(value).digest('hex');
}

function safePath(path, prefixes, extension) {
  if (typeof path !== 'string' || path.trim() !== path || path.length === 0 || path.includes('\\')) return false;
  if (isAbsolute(path) || path.split('/').some((part) => !part || part === '.' || part === '..')) return false;
  return prefixes.some((prefix) => path.startsWith(prefix)) && path.endsWith(extension);
}

function validUtc(value) {
  return typeof value === 'string'
    && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value)
    && Number.isFinite(Date.parse(value));
}

function requireEvidence(record, label, evidencePaths) {
  if (!record || typeof record !== 'object' || Array.isArray(record) || record.status !== 'VERIFIED') {
    throw new Error(label + ' must be VERIFIED before QA DDL is allowed.');
  }
  if (!validUtc(record.verified_at)) throw new Error(label + ' must include a valid UTC timestamp.');
  if (!safePath(record.evidence_path, [EVIDENCE_PREFIX], '.md')) {
    throw new Error(label + ' must reference a docs/operations evidence file.');
  }
  if (!evidencePaths.has(record.evidence_path)) throw new Error(label + ' evidence file is missing.');
}

export function validateQaSchemaBaseline({
  manifest,
  manifestBytes,
  projectRef,
  postgresMajorVersion,
  expectedManifestSha256,
  readFile,
  evidencePaths = new Set(),
  trackedSqlFiles = [],
  migrationChangesSinceBaseline = [],
} = {}) {
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
    throw new Error('The canonical QA schema baseline manifest is missing or invalid.');
  }
  if (!Buffer.isBuffer(manifestBytes) || manifestBytes.length === 0
    || !SHA256.test(expectedManifestSha256 || '')
    || digest(manifestBytes) !== expectedManifestSha256) {
    throw new Error('EAH_QA_SCHEMA_BASELINE_MANIFEST_SHA256 is missing or does not pin the reviewed manifest.');
  }
  if (manifest.schema_version !== 2) throw new Error('Unsupported QA schema baseline manifest version.');
  if (manifest.status !== 'VERIFIED') throw new Error('The canonical QA schema baseline is NOT_READY; no QA DDL may run.');
  if (projectRef !== EAH_QA_PROJECT_REF || manifest.project_ref !== EAH_QA_PROJECT_REF) {
    throw new Error('The QA schema baseline does not identify the exact isolated EAH QA project.');
  }
  if (postgresMajorVersion !== EAH_QA_POSTGRES_MAJOR_VERSION
    || manifest.postgres_major_version !== EAH_QA_POSTGRES_MAJOR_VERSION) {
    throw new Error('The QA schema baseline requires PostgreSQL 17 on both source and target.');
  }
  if (typeof readFile !== 'function') throw new Error('A safe repository file reader is required.');

  requireEvidence(manifest.restore_drill, 'QA remote restore drill', evidencePaths);
  if (manifest.restore_drill.target_type !== 'REMOTE_DISPOSABLE_POSTGRESQL_17'
    || manifest.restore_drill.postgres_major_version !== EAH_QA_POSTGRES_MAJOR_VERSION) {
    throw new Error('Restore evidence must prove a remote disposable PostgreSQL 17 restore.');
  }
  requireEvidence(manifest.default_acl_review, 'QA default ACL review', evidencePaths);

  if (typeof manifest.source_commit !== 'string' || !COMMIT_SHA.test(manifest.source_commit)) {
    throw new Error('The QA baseline must identify its exact source commit.');
  }
  if (!Array.isArray(manifest.source_inventory) || manifest.source_inventory.length === 0) {
    throw new Error('The canonical QA baseline must classify every tracked migration-path SQL file.');
  }
  if (!SHA256.test(manifest.source_inventory_sha256 || '')
    || digest(JSON.stringify(manifest.source_inventory)) !== manifest.source_inventory_sha256) {
    throw new Error('The canonical QA source inventory digest does not match the manifest.');
  }
  if (!Array.isArray(trackedSqlFiles)) {
    throw new Error('The tracked migration-path SQL file inventory is required.');
  }

  const sourceInventoryByPath = new Map();
  let previousSourcePath = '';
  for (const source of manifest.source_inventory) {
    if (!source || typeof source !== 'object' || Array.isArray(source)
      || !safePath(source.path, SOURCE_PREFIXES, '.sql')
      || !SHA256.test(source.sha256 || '')
      || !SOURCE_DISPOSITIONS.has(source.disposition)) {
      throw new Error('The QA source inventory contains an invalid path, digest or disposition.');
    }
    if (sourceInventoryByPath.has(source.path)) {
      throw new Error('The QA source inventory contains a duplicate path.');
    }
    if (previousSourcePath && source.path <= previousSourcePath) {
      throw new Error('The QA source inventory must be sorted by path for deterministic verification.');
    }
    previousSourcePath = source.path;
    if (source.disposition !== 'apply'
      && (typeof source.reason !== 'string' || source.reason.trim().length < 20)) {
      throw new Error('Every excluded SQL source file requires a documented classification reason.');
    }
    const bytes = readFile(source.path);
    if (!Buffer.isBuffer(bytes) || bytes.length === 0) {
      throw new Error('A classified QA SQL source file is missing or empty: ' + source.path);
    }
    if (digest(bytes) !== source.sha256) {
      throw new Error('A classified QA SQL source file changed after inventory: ' + source.path);
    }
    sourceInventoryByPath.set(source.path, source);
  }

  const actualTrackedPaths = [...new Set(trackedSqlFiles)].sort();
  const classifiedPaths = [...sourceInventoryByPath.keys()].sort();
  if (actualTrackedPaths.length !== classifiedPaths.length
    || actualTrackedPaths.some((path, index) => path !== classifiedPaths[index])) {
    throw new Error('The source inventory does not cover every tracked migration-path SQL file exactly once.');
  }

  if (!Array.isArray(manifest.migration_files) || manifest.migration_files.length === 0) {
    throw new Error('The QA baseline must contain a non-empty ordered migration inventory.');
  }
  const seen = new Set();
  for (const migration of manifest.migration_files) {
    if (!migration || typeof migration !== 'object' || Array.isArray(migration)
      || !safePath(migration.path, SOURCE_PREFIXES, '.sql') || !SHA256.test(migration.sha256 || '')) {
      throw new Error('The QA migration inventory contains an invalid path or SHA-256 digest.');
    }
    if (seen.has(migration.path)) throw new Error('The QA migration inventory contains a duplicate path.');
    seen.add(migration.path);
    const source = sourceInventoryByPath.get(migration.path);
    if (!source || source.disposition !== 'apply' || source.sha256 !== migration.sha256) {
      throw new Error('The ordered bootstrap migration list must exactly match source files classified as apply.');
    }
  }
  const applyPaths = [...sourceInventoryByPath.values()]
    .filter((source) => source.disposition === 'apply')
    .map((source) => source.path);
  if (seen.size !== applyPaths.length || applyPaths.some((path) => !seen.has(path))) {
    throw new Error('The ordered bootstrap migration list omits a source file classified as apply.');
  }
  for (const requiredMigration of REQUIRED_QA_MIGRATIONS) {
    if (!seen.has(requiredMigration)) {
      throw new Error('The canonical QA migration inventory is missing required security migration: ' + requiredMigration);
    }
  }

  if (!SHA256.test(manifest.migration_inventory_sha256 || '')
    || digest(JSON.stringify(manifest.migration_files)) !== manifest.migration_inventory_sha256) {
    throw new Error('The canonical QA migration inventory digest does not match the manifest.');
  }
  if (migrationChangesSinceBaseline.length > 0) {
    throw new Error('Migration source changed after the QA baseline commit; reconcile the baseline before DDL.');
  }
  if (manifest.schema_file !== 'schema.sql' || !SHA256.test(manifest.schema_sha256 || '')) {
    throw new Error('The QA baseline must reference schema.sql and a valid SHA-256 digest.');
  }

  const schemaBytes = readFile('web/supabase/qa-baseline/schema.sql');
  if (!Buffer.isBuffer(schemaBytes) || schemaBytes.length === 0) {
    throw new Error('The canonical QA schema.sql baseline file is missing or empty.');
  }
  if (digest(schemaBytes) !== manifest.schema_sha256) {
    throw new Error('The canonical QA schema.sql file does not match the manifest SHA-256.');
  }
  if (manifest.default_acl_file !== 'public-default-acl.sql'
    || !SHA256.test(manifest.default_acl_sha256 || '')) {
    throw new Error('The QA baseline must pin the public default ACL bootstrap SQL with a SHA-256 digest.');
  }
  const defaultAclBytes = readFile(DEFAULT_ACL_FILE);
  if (!Buffer.isBuffer(defaultAclBytes) || defaultAclBytes.length === 0) {
    throw new Error('The QA public default ACL bootstrap SQL file is missing or empty.');
  }
  if (digest(defaultAclBytes) !== manifest.default_acl_sha256) {
    throw new Error('The QA public default ACL bootstrap SQL does not match the manifest SHA-256.');
  }

  return {
    projectRef,
    postgresMajorVersion,
    schemaSha256: manifest.schema_sha256,
    defaultAclSha256: manifest.default_acl_sha256,
    migrationCount: manifest.migration_files.length,
    migrationInventorySha256: manifest.migration_inventory_sha256,
  };
}

export function applyQaSchema({ databaseUrl, runPsql = spawnSync } = {}) {
  if (typeof databaseUrl !== 'string' || databaseUrl.trim() === '') {
    throw new Error('A verified QA database URL is required to apply the canonical schema.');
  }

  const schemaPath = resolve(ROOT, 'web/supabase/qa-baseline/schema.sql');
  process.stdout.write('Applying the verified canonical QA schema baseline.\\n');
  const result = runPsql('psql', [
    '--no-psqlrc',
    '--set=ON_ERROR_STOP=1',
    '--dbname',
    databaseUrl,
    '--file',
    schemaPath,
  ], {
    cwd: ROOT,
    stdio: 'inherit',
    env: { ...process.env, PGCONNECT_TIMEOUT: '15' },
  });

  if (result?.error || result?.status !== 0) {
    throw new Error('Failed to apply the canonical QA schema baseline.');
  }
}

export function applyQaMigrations({ databaseUrl, migrations, runPsql = spawnSync } = {}) {
  if (typeof databaseUrl !== 'string' || databaseUrl.trim() === '') {
    throw new Error('A verified QA database URL is required to apply migrations.');
  }
  if (!Array.isArray(migrations) || migrations.length === 0) {
    throw new Error('The verified QA manifest contains no migrations to apply.');
  }

  for (const [index, migration] of migrations.entries()) {
    if (!migration || typeof migration !== 'object'
      || !safePath(migration.path, SOURCE_PREFIXES, '.sql')) {
      throw new Error('The verified QA manifest contains an unsafe migration path.');
    }

    process.stdout.write(
      'Applying pinned QA migration '
        + (index + 1)
        + '/'
        + migrations.length
        + ': '
        + migration.path
        + '\n',
    );
    const result = runPsql('psql', [
      '--no-psqlrc',
      '--set=ON_ERROR_STOP=1',
      '--dbname',
      databaseUrl,
      '--file',
      resolve(ROOT, migration.path),
    ], {
      cwd: ROOT,
      stdio: 'inherit',
      env: { ...process.env, PGCONNECT_TIMEOUT: '15' },
    });

    if (result?.error || result?.status !== 0) {
      throw new Error('Failed to apply the pinned QA migration: ' + migration.path);
    }
  }
}

function readRepositoryFile(repositoryPath) {
  const absolute = resolve(ROOT, repositoryPath);
  const relativePath = relative(ROOT, absolute);
  if (relativePath.startsWith('..') || isAbsolute(relativePath)) {
    throw new Error('The QA baseline manifest references a path outside the repository.');
  }
  let stat;
  try {
    stat = lstatSync(absolute);
  } catch {
    throw new Error('Required QA baseline file is missing: ' + repositoryPath);
  }
  if (!stat.isFile() || stat.isSymbolicLink()) {
    throw new Error('Required QA baseline evidence must be a regular file: ' + repositoryPath);
  }
  return readFileSync(absolute);
}

/**
 * Inspect live PostgreSQL defaults before any QA schema DDL.
 * PUBLIC and roles whose privileges are inherited by anon/authenticated are
 * rejected across tables, sequences and functions. PostgreSQL's implicit
 * PUBLIC EXECUTE function default is checked even when pg_default_acl has
 * no explicit global row.
 */
export function verifyQaDefaultAcl({ databaseUrl, runPsql = spawnSync, objectTypes = ['r', 'S', 'f'] } = {}) {
  if (typeof databaseUrl !== 'string' || databaseUrl.trim() === '') {
    throw new Error('A verified QA database URL is required to inspect default ACLs.');
  }

  const allowedObjectTypes = new Set(['r', 'S', 'f']);
  if (!Array.isArray(objectTypes) || objectTypes.length === 0
    || objectTypes.some((type) => !allowedObjectTypes.has(type))) {
    throw new Error('The default ACL verifier received an unsupported object type filter.');
  }
  const objectTypeSql = [...new Set(objectTypes)].map((type) => "'" + type + "'").join(', ');
  const includeImplicitFunctionDefault = objectTypes.includes('f');

  const query = `
    WITH explicit_defaults AS (
      SELECT
        default_acl.defaclobjtype,
        COALESCE(schema_row.nspname, '<global>') AS schema_name,
        acl.grantee AS grantee_oid,
        grantee_role.oid AS grantee_role_oid,
        CASE WHEN acl.grantee = 0 THEN 'PUBLIC' ELSE grantee_role.rolname END AS grantee_name,
        string_agg(acl.privilege_type, ',' ORDER BY acl.privilege_type) AS privileges
      FROM pg_default_acl AS default_acl
      JOIN pg_roles AS owner_role ON owner_role.oid = default_acl.defaclrole
      LEFT JOIN pg_namespace AS schema_row ON schema_row.oid = default_acl.defaclnamespace
      CROSS JOIN LATERAL aclexplode(default_acl.defaclacl) AS acl
      LEFT JOIN pg_roles AS grantee_role ON grantee_role.oid = acl.grantee
      WHERE owner_role.rolname = 'postgres'
        AND default_acl.defaclobjtype IN (${objectTypeSql})
        AND (
          default_acl.defaclnamespace = 0
          OR schema_row.nspname = 'public'
          OR ${includeImplicitFunctionDefault ? "default_acl.defaclobjtype = 'f'" : 'FALSE'}
        )
      GROUP BY
        default_acl.defaclobjtype,
        schema_row.nspname,
        acl.grantee,
        grantee_role.oid,
        grantee_role.rolname
    ),
    unsafe_explicit_defaults AS (
      SELECT
        schema_name || '|' ||
        CASE defaclobjtype
          WHEN 'r' THEN 'table'
          WHEN 'S' THEN 'sequence'
          WHEN 'f' THEN 'function'
        END || '|' ||
        grantee_name || '|' || privileges AS violation
      FROM explicit_defaults
      WHERE grantee_oid = 0
        OR pg_has_role('anon', grantee_role_oid, 'USAGE')
        OR pg_has_role('authenticated', grantee_role_oid, 'USAGE')
    ),
    implicit_function_default AS (
      SELECT '<global>|function|PUBLIC|EXECUTE' AS violation
      FROM pg_roles AS owner_role
      WHERE owner_role.rolname = 'postgres'
        AND ${includeImplicitFunctionDefault ? 'TRUE' : 'FALSE'}
        AND NOT EXISTS (
          SELECT 1
          FROM pg_default_acl AS global_function_acl
          WHERE global_function_acl.defaclrole = owner_role.oid
            AND global_function_acl.defaclobjtype = 'f'
            AND global_function_acl.defaclnamespace = 0
        )
    )
    SELECT violation FROM unsafe_explicit_defaults
    UNION ALL
    SELECT violation FROM implicit_function_default
    ORDER BY violation;
  `;
  const result = runPsql('psql', [
    '--no-psqlrc',
    '--tuples-only',
    '--no-align',
    '--set=ON_ERROR_STOP=1',
    '--dbname',
    databaseUrl,
    '--command',
    query,
  ], {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 1024 * 1024,
    env: { ...process.env, PGCONNECT_TIMEOUT: '15' },
  });

  if (result?.error || result?.status !== 0) {
    throw new Error('Could not verify live PostgreSQL default ACLs on isolated QA.');
  }

  const violations = String(result.stdout || '')
    .split(/\r?\n/)
    .map((row) => row.trim())
    .filter(Boolean);
  if (violations.length > 0) {
    throw new Error(
      'Unsafe postgres-owned global/public table or sequence defaults, or schema-specific function defaults, grant privileges to PUBLIC or a role inherited by anon/authenticated: '
        + violations.join('; '),
    );
  }

  return { safe: true };
}

function postgresMajor(databaseUrl) {
  const result = spawnSync('psql', [
    '--no-psqlrc',
    '--tuples-only',
    '--no-align',
    '--dbname',
    databaseUrl,
    '--command',
    'SHOW server_version_num;',
  ], {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 1024 * 1024,
    env: { ...process.env, PGCONNECT_TIMEOUT: '15' },
  });
  if (result.error || result.status !== 0) {
    throw new Error('Could not read PostgreSQL server_version_num from isolated QA.');
  }
  const version = Number.parseInt(String(result.stdout || '').trim(), 10);
  if (!Number.isInteger(version) || version < 10000) throw new Error('QA returned an invalid PostgreSQL version.');
  return Math.floor(version / 10000);
}

function trackedMigrationSqlFiles() {
  const result = spawnSync('git', ['ls-files', '-z', '--', 'docs/migrations', 'web/supabase/migrations'], {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 4 * 1024 * 1024,
  });
  if (result.error || result.status !== 0) {
    throw new Error('Could not enumerate tracked migration-path SQL files.');
  }
  return String(result.stdout || '')
    .split('\0')
    .filter((path) => path.endsWith('.sql'))
    .sort();
}

function migrationDiff(sourceCommit) {
  const ancestor = spawnSync('git', ['merge-base', '--is-ancestor', sourceCommit, 'HEAD'], {
    cwd: ROOT, encoding: 'utf8',
  });
  if (ancestor.error || ancestor.status !== 0) {
    throw new Error('The QA baseline source commit is not an ancestor of this workflow checkout.');
  }
  const diff = spawnSync('git', [
    'diff', '--name-only', sourceCommit + '..HEAD', '--', 'docs/migrations', 'web/supabase/migrations',
  ], { cwd: ROOT, encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  if (diff.error || diff.status !== 0) throw new Error('Could not verify migration-source freshness.');
  return String(diff.stdout || '').split('\n').map((path) => path.trim()).filter(Boolean);
}

function loadVerifiedQaBaseline(databaseUrl, projectRef) {
  const manifestBytes = readRepositoryFile('web/supabase/qa-baseline/manifest.json');
  let manifest;
  try {
    manifest = JSON.parse(manifestBytes.toString('utf8'));
  } catch {
    throw new Error('The canonical QA schema baseline manifest is not valid JSON.');
  }
  if (manifest.status !== 'VERIFIED') {
    throw new Error('The canonical QA schema baseline is NOT_READY; no QA DDL may run.');
  }

  const paths = [manifest.restore_drill?.evidence_path, manifest.default_acl_review?.evidence_path]
    .filter((path) => typeof path === 'string');
  const evidencePaths = new Set(paths.filter((path) => {
    try { readRepositoryFile(path); return true; } catch { return false; }
  }));

  const result = validateQaSchemaBaseline({
    manifest,
    manifestBytes,
    projectRef,
    postgresMajorVersion: postgresMajor(databaseUrl),
    expectedManifestSha256: process.env.EAH_QA_SCHEMA_BASELINE_MANIFEST_SHA256,
    readFile: readRepositoryFile,
    evidencePaths,
    trackedSqlFiles: trackedMigrationSqlFiles(),
    migrationChangesSinceBaseline: migrationDiff(manifest.source_commit),
  });
  return { manifest, result };
}

export function applyQaDefaultAcl({ databaseUrl, runPsql = spawnSync } = {}) {
  if (typeof databaseUrl !== 'string' || databaseUrl.trim() === '') {
    throw new Error('A verified QA database URL is required to apply default ACLs.');
  }
  const projectRef = validateQaDatabaseTarget(databaseUrl, EAH_QA_PROJECT_REF);
  if (projectRef !== EAH_QA_PROJECT_REF) {
    throw new Error('The QA ACL bootstrap accepts only the exact isolated EAH QA project.');
  }

  // Recovery, canonical schema, migration inventory, external manifest hash and
  // ACL review evidence must all be VERIFIED before any write.
  loadVerifiedQaBaseline(databaseUrl, projectRef);

  // The bootstrap changes only table/sequence defaults. Reject unsafe function
  // defaults first; global PUBLIC EXECUTE is not changed by this file.
  verifyQaDefaultAcl({ databaseUrl, runPsql, objectTypes: ['f'] });

  const aclPath = resolve(ROOT, DEFAULT_ACL_FILE);
  process.stdout.write('Applying the pinned QA public table/sequence default ACL baseline.\\n');
  const result = runPsql('psql', [
    '--no-psqlrc',
    '--set=ON_ERROR_STOP=1',
    '--dbname',
    databaseUrl,
    '--file',
    aclPath,
  ], {
    cwd: ROOT,
    stdio: 'inherit',
    env: { ...process.env, PGCONNECT_TIMEOUT: '15' },
  });
  if (result?.error || result?.status !== 0) {
    throw new Error('Failed to apply the pinned QA public table/sequence default ACL baseline.');
  }

  verifyQaDefaultAcl({ databaseUrl, runPsql });
  return { applied: true, projectRef };
}

function main() {
  const databaseUrl = process.env.SUPABASE_DB_URL;
  const allowedRef = process.env.EAH_QA_ALLOWED_PROJECT_REF;
  const projectRef = validateQaDatabaseTarget(databaseUrl, allowedRef);
  if (projectRef !== EAH_QA_PROJECT_REF || allowedRef !== EAH_QA_PROJECT_REF) {
    throw new Error('The QA schema baseline verifier accepts only the approved EAH QA project ref.');
  }

  if (process.argv.includes('--apply-default-acl')) {
    const aclResult = applyQaDefaultAcl({ databaseUrl });
    process.stdout.write('Pinned QA public table/sequence default ACL baseline applied and verified.\\n');
    process.stdout.write('QA project: ' + aclResult.projectRef + '\\n');
    return;
  }

  const { manifest, result } = loadVerifiedQaBaseline(databaseUrl, projectRef);
  verifyQaDefaultAcl({ databaseUrl });

  process.stdout.write('Canonical EAH QA schema baseline verified.\\n');
  process.stdout.write('QA project: ' + result.projectRef + '\\n');
  process.stdout.write('PostgreSQL major version: ' + result.postgresMajorVersion + '\\n');
  process.stdout.write('Baseline schema SHA-256: ' + result.schemaSha256 + '\\n');
  process.stdout.write('Pinned migration files: ' + result.migrationCount + '\\n');
  process.stdout.write('Pinned ACL SQL SHA-256: ' + result.defaultAclSha256 + '\\n');
  if (process.argv.includes('--apply-schema')) {
    applyQaSchema({ databaseUrl });
  }
  if (process.argv.includes('--apply-migrations')) {
    applyQaMigrations({ databaseUrl, migrations: manifest.migration_files });
  }
}

const isDirectExecution = process.argv[1]
  && fileURLToPath(import.meta.url) === resolve(process.argv[1]);

if (isDirectExecution) {
  try {
    main();
  } catch (error) {
    process.stderr.write('::error::' + (error instanceof Error ? error.message : 'QA schema baseline verification failed.') + '\n');
    process.exitCode = 1;
  }
}
