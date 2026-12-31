import { createHash } from 'node:crypto'
import { appendFileSync, chmodSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, relative, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { spawnSync } from 'node:child_process'

import {
  createQaBackup,
  EAH_QA_POSTGRES_MAJOR_VERSION,
  EAH_QA_PROJECT_REF,
} from './backup-qa.mjs'

const webDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const REQUIRED_TARGET = {
  hostname: '127.0.0.1',
  port: '5432',
  username: 'supabase_admin',
  database: 'eah_restore',
}

export function validateRestoreWorkspacePath(rawPath, allowedRoots = [tmpdir(), process.env.RUNNER_TEMP].filter(Boolean)) {
  if (typeof rawPath !== 'string' || rawPath.trim() === '') {
    throw new Error('The restore workspace path is required.')
  }

  const workspace = resolve(rawPath)
  const isOwnedTempChild = allowedRoots.some((rootPath) => {
    const relativePath = relative(resolve(rootPath), workspace)
    return relativePath !== ''
      && !relativePath.startsWith('..' + sep)
      && relativePath !== '..'
      && !relativePath.includes(sep)
      && /^eah-qa-restore-drill(?:-[A-Za-z0-9_-]+)?$/.test(relativePath)
  })

  if (!isOwnedTempChild) {
    throw new Error('Refusing to own or delete a restore workspace outside the dedicated temporary drill directory.')
  }

  return workspace
}

export function validateEphemeralTargetUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || rawUrl.trim() === '') {
    throw new Error('The ephemeral PostgreSQL target URL is required.')
  }

  let parsed
  try {
    parsed = new URL(rawUrl)
  } catch {
    throw new Error('The ephemeral PostgreSQL target URL is invalid.')
  }

  if (!['postgres:', 'postgresql:'].includes(parsed.protocol)
    || parsed.hostname !== REQUIRED_TARGET.hostname
    || parsed.port !== REQUIRED_TARGET.port
    || decodeURIComponent(parsed.username) !== REQUIRED_TARGET.username
    || parsed.pathname !== '/' + REQUIRED_TARGET.database
    || parsed.searchParams.get('sslmode') !== 'disable'
    || [...parsed.searchParams.keys()].length !== 1
    || parsed.hash) {
    throw new Error('Refusing restore: target must be the fixed loopback-only eah_restore database on port 5432.')
  }

  if (parsed.password !== 'restore-only-local') {
    throw new Error('Refusing restore: the ephemeral target password does not match the fixed disposable container.')
  }

  return parsed
}

export function getSchemaOnlyExportFiles(files) {
  if (!Array.isArray(files) || files.length !== 1
    || files[0]?.name !== 'schema.sql'
    || !Number.isInteger(files[0]?.bytes) || files[0].bytes < 1
    || !/^[a-f0-9]{64}$/.test(files[0]?.sha256 ?? '')) {
    throw new Error('The QA export must contain only one non-empty, checksummed schema.sql file.')
  }
  return files
}

const PLATFORM_MANAGED_EXTENSIONS = new Set(['plpgsql', 'supabase_vault'])

function quoteSqlIdentifier(value) {
  return '"' + String(value).replaceAll('"', '""') + '"'
}

function quoteSqlLiteral(value) {
  return "'" + String(value).replaceAll("'", "''") + "'"
}

function normalizeExtensionRows(extensions) {
  if (!Array.isArray(extensions)) {
    throw new Error('The source and target extension inventories must be arrays.')
  }

  return extensions.map((extension) => {
    if (!Array.isArray(extension) || extension.length !== 4
      || typeof extension[0] !== 'string' || !/^[a-zA-Z_][a-zA-Z0-9_-]*$/.test(extension[0])
      || typeof extension[1] !== 'string' || extension[1].trim() === ''
      || typeof extension[2] !== 'string' || extension[2].trim() === ''
      || !['postgres', 'supabase_admin'].includes(extension[3])) {
      throw new Error('An extension inventory row is invalid; refusing to prepare the restore target.')
    }
    return [extension[0], extension[1], extension[2], extension[3]]
  })
}

export function getComparableExtensionSnapshot(extensions) {
  return normalizeExtensionRows(extensions)
    .filter(([name]) => !PLATFORM_MANAGED_EXTENSIONS.has(name))
    .sort((left, right) => left[0].localeCompare(right[0]))
}

const PLATFORM_RESERVED_ROLES = new Set([
  'anon',
  'authenticated',
  'authenticator',
  'dashboard_user',
  'pgbouncer',
  'postgres',
  'service_role',
  'pgtle_admin',
])

export function getUnsupportedDatabaseRoles(roleNames) {
  if (!Array.isArray(roleNames) || roleNames.some((name) => typeof name !== 'string' || name.trim() === '')) {
    throw new Error('The source database role inventory is invalid.')
  }

  return [...new Set(roleNames)]
    .filter((name) => !PLATFORM_RESERVED_ROLES.has(name)
      && !name.startsWith('pg_')
      && !name.startsWith('supabase_')
      && !name.startsWith('pgsodium_'))
    .sort()
}

function assertNoUnsupportedDatabaseRoles(rawUrl) {
  const result = runPsql(rawUrl, [
    '--tuples-only',
    '--no-align',
    '--command',
    `SELECT COALESCE(jsonb_agg(rolname ORDER BY rolname), '[]'::jsonb)::text
       FROM pg_roles
      WHERE left(rolname, 3) <> 'pg_'
        AND left(rolname, 9) <> 'supabase_'
        AND left(rolname, 9) <> 'pgsodium_'
        AND rolname NOT IN ('anon', 'authenticated', 'authenticator', 'dashboard_user',
                            'pgbouncer', 'postgres', 'service_role', 'pgtle_admin');`,
  ])

  let roles
  try {
    roles = JSON.parse(String(result.stdout || '').trim())
  } catch {
    throw new Error('The source database role inventory is invalid; refusing a schema-only restore without role definitions.')
  }
  const unsupported = getUnsupportedDatabaseRoles(roles)
  if (unsupported.length > 0) {
    throw new Error(
      'The source schema references non-platform database roles that are not exported by this drill: ' +
      unsupported.join(', ') + '. Refusing to restore ACLs without their role definitions.',
    )
  }
}

export function isVaultDependencyFree(counts) {
  const keys = [
    'routines',
    'views',
    'policies',
    'triggers',
  ]
  if (!counts || typeof counts !== 'object'
    || keys.some((key) => !Number.isInteger(counts[key]) || counts[key] < 0)) {
    throw new Error('The Vault dependency inventory is invalid.')
  }
  return keys.every((key) => counts[key] === 0)
}

const UNSUPPORTED_CATALOG_FEATURES = [
  'inheritance_edges',
  'partitioned_relations',
  'domain_types',
  'range_types',
  'standalone_composite_types',
  'custom_base_types',
  'custom_collations',
  'custom_operators',
  'custom_opclasses',
  'extended_statistics',
  'foreign_tables',
]

export function getUnsupportedCatalogFeatures(counts) {
  if (!counts || typeof counts !== 'object'
    || UNSUPPORTED_CATALOG_FEATURES.some((key) => !Number.isInteger(counts[key]) || counts[key] < 0)) {
    throw new Error('The catalog feature inventory is invalid.')
  }
  return UNSUPPORTED_CATALOG_FEATURES.filter((key) => counts[key] > 0)
}

function assertSupportedCatalogFeatures(rawUrl) {
  const result = runPsql(rawUrl, [
    '--tuples-only',
    '--no-align',
    '--command',
    `SELECT jsonb_build_object(
      'inheritance_edges', (
        SELECT count(*) FROM pg_inherits AS i
        JOIN pg_class AS child ON child.oid = i.inhrelid
        JOIN pg_namespace AS n ON n.oid = child.relnamespace
        WHERE n.nspname IN ('public', 'private')
      ),
      'partitioned_relations', (
        SELECT count(*) FROM pg_partitioned_table AS p
        JOIN pg_class AS c ON c.oid = p.partrelid
        JOIN pg_namespace AS n ON n.oid = c.relnamespace
        WHERE n.nspname IN ('public', 'private')
      ),
      'domain_types', (
        SELECT count(*) FROM pg_type AS t
        JOIN pg_namespace AS n ON n.oid = t.typnamespace
        WHERE n.nspname IN ('public', 'private') AND t.typtype = 'd'
      ),
      'range_types', (
        SELECT count(*) FROM pg_type AS t
        JOIN pg_namespace AS n ON n.oid = t.typnamespace
        WHERE n.nspname IN ('public', 'private') AND t.typtype = 'r'
      ),
      'standalone_composite_types', (
        SELECT count(*) FROM pg_type AS t
        JOIN pg_namespace AS n ON n.oid = t.typnamespace
        WHERE n.nspname IN ('public', 'private') AND t.typtype = 'c' AND t.typrelid = 0
      ),
      'custom_base_types', (
        SELECT count(*) FROM pg_type AS t
        JOIN pg_namespace AS n ON n.oid = t.typnamespace
        WHERE n.nspname IN ('public', 'private')
          AND t.typtype = 'b' AND t.typelem = 0 AND t.typbasetype = 0
      ),
      'custom_collations', (
        SELECT count(*) FROM pg_collation AS c
        JOIN pg_namespace AS n ON n.oid = c.collnamespace
        WHERE n.nspname IN ('public', 'private')
      ),
      'custom_operators', (
        SELECT count(*) FROM pg_operator AS o
        JOIN pg_namespace AS n ON n.oid = o.oprnamespace
        WHERE n.nspname IN ('public', 'private')
      ),
      'custom_opclasses', (
        SELECT count(*) FROM pg_opclass AS o
        JOIN pg_namespace AS n ON n.oid = o.opcnamespace
        WHERE n.nspname IN ('public', 'private')
      ),
      'extended_statistics', (
        SELECT count(*) FROM pg_statistic_ext AS s
        JOIN pg_namespace AS n ON n.oid = s.stxnamespace
        WHERE n.nspname IN ('public', 'private')
      ),
      'foreign_tables', (
        SELECT count(*) FROM pg_class AS c
        JOIN pg_namespace AS n ON n.oid = c.relnamespace
        WHERE n.nspname IN ('public', 'private') AND c.relkind = 'f'
      )
    )::text;`,
  ])

  let counts
  try {
    counts = JSON.parse(String(result.stdout || '').trim())
  } catch {
    throw new Error('The unsupported catalog feature inventory is invalid; refusing schema-only restore.')
  }
  const unsupported = getUnsupportedCatalogFeatures(counts)
  if (unsupported.length > 0) {
    throw new Error(
      'The QA application schema contains catalog features not represented by this restore comparison: ' +
      unsupported.join(', ') + '. Refusing an incomplete schema parity result.',
    )
  }
}

function assertNoVaultDependencies(rawUrl) {
  const result = runPsql(rawUrl, [
    '--tuples-only',
    '--no-align',
    '--command',
    `SELECT jsonb_build_object(
      'routines', (
        SELECT count(*) FROM pg_proc AS p
        JOIN pg_namespace AS n ON n.oid = p.pronamespace
        WHERE n.nspname IN ('public', 'private')
          AND p.prokind IN ('f', 'p')
          AND pg_get_functiondef(p.oid) ILIKE '%vault.%'
      ),
      'views', (
        SELECT count(*) FROM pg_class AS c
        JOIN pg_namespace AS n ON n.oid = c.relnamespace
        WHERE n.nspname IN ('public', 'private')
          AND c.relkind IN ('v', 'm')
          AND pg_get_viewdef(c.oid, true) ILIKE '%vault.%'
      ),
      'policies', (
        SELECT count(*) FROM pg_policies
        WHERE schemaname IN ('public', 'private')
          AND (COALESCE(qual, '') ILIKE '%vault.%'
            OR COALESCE(with_check, '') ILIKE '%vault.%')
      ),
      'triggers', (
        SELECT count(*) FROM pg_trigger AS t
        JOIN pg_class AS c ON c.oid = t.tgrelid
        JOIN pg_namespace AS n ON n.oid = c.relnamespace
        WHERE n.nspname IN ('public', 'private')
          AND pg_get_triggerdef(t.oid, true) ILIKE '%vault.%'
      )
    )::text;`,
  ])

  let counts
  try {
    counts = JSON.parse(String(result.stdout || '').trim())
  } catch {
    throw new Error('The excluded Vault dependency inventory is invalid; refusing schema-only restore.')
  }
  if (!isVaultDependencyFree(counts)) {
    throw new Error(
      'The QA application schema references the excluded Vault platform schema. ' +
      'This schema-only drill does not provision Vault or copy Vault secrets; refusing an incomplete restore.',
    )
  }
}

export function getExtensionPreparationStatements(sourceExtensions, targetExtensions) {
  const source = getComparableExtensionSnapshot(sourceExtensions)
  const target = getComparableExtensionSnapshot(targetExtensions)
  const targetByName = new Map(target.map(([name, version, schema, owner]) => [name, { version, schema, owner }]))
  const statements = []

  for (const [name, version, schema, owner] of source) {
    if (schema !== 'extensions') {
      throw new Error(
        'The QA schema uses extension "' + name + '" in the unsupported schema "' + schema + '"; refusing to guess its platform setup.',
      )
    }

    const installed = targetByName.get(name)
    if (installed) {
      if (installed.version !== version || installed.schema !== schema || installed.owner !== owner) {
        throw new Error(
          'The disposable image has extension "' + name + '" at ' +
          installed.version + ' in schema "' + installed.schema +
          ' owned by "' + installed.owner + '" but QA requires ' + version +
          ' in schema "' + schema + '" owned by "' + owner +
          '". Refusing extension version, relocation or ownership drift.',
        )
      }
      continue
    }

    statements.push('SET ROLE ' + quoteSqlIdentifier(owner))
    statements.push(
      'CREATE EXTENSION IF NOT EXISTS ' + quoteSqlIdentifier(name) +
      ' WITH SCHEMA ' + quoteSqlIdentifier(schema) +
      ' VERSION ' + quoteSqlLiteral(version),
    )
    statements.push('RESET ROLE')
  }

  return statements
}

function verifySchemaExportFile(file, schemaPath) {
  const stat = lstatSync(schemaPath)
  if (!stat.isFile() || stat.isSymbolicLink() || stat.size !== file.bytes || (stat.mode & 0o077) !== 0) {
    throw new Error('The schema export file changed or is not private; refusing to restore it.')
  }
  const digest = createHash('sha256').update(readFileSync(schemaPath)).digest('hex')
  if (digest !== file.sha256) {
    throw new Error('The schema export checksum does not match the verified manifest.')
  }
}

export function getDisabledRlsRelations(snapshot) {
  return (snapshot?.relations ?? [])
    .filter((relation) => ['r', 'p'].includes(relation[2]) && relation[5] !== true)
    .map((relation) => relation[0] + '.' + relation[1])
    .sort()
}

export function compareCatalogSnapshots(source, restored) {
  if (!source || typeof source !== 'object' || !restored || typeof restored !== 'object') {
    throw new Error('Both source and restored catalog snapshots are required.')
  }

  const keys = [
    'object_owners',
    'relations',
    'columns',
    'types',
    'enum_labels',
    'constraints',
    'indexes',
    'views',
    'policies',
    'routines',
    'aggregates',
    'triggers',
    'sequences',
    'sequence_ownership',
    'relation_acls',
    'column_acls',
    'type_acls',
    'function_acls',
    'schema_acls',
    'default_acls',
    'publications',
    'event_triggers',
  ]
  const differences = keys.filter((key) => JSON.stringify(source[key] ?? []) !== JSON.stringify(restored[key] ?? []))
  if (
    JSON.stringify(getComparableExtensionSnapshot(source.extensions ?? [])) !==
    JSON.stringify(getComparableExtensionSnapshot(restored.extensions ?? []))
  ) {
    differences.push('extensions')
  }
  return {
    equal: differences.length === 0,
    differences,
    sourceCounts: snapshotCounts(source),
    restoredCounts: snapshotCounts(restored),
    disabledRlsRelations: getDisabledRlsRelations(source),
  }
}

function snapshotCounts(snapshot) {
  return {
    objectOwners: snapshot.object_owners?.length ?? 0,
    relations: snapshot.relations?.length ?? 0,
    columns: snapshot.columns?.length ?? 0,
    types: snapshot.types?.length ?? 0,
    enumLabels: snapshot.enum_labels?.length ?? 0,
    constraints: snapshot.constraints?.length ?? 0,
    indexes: snapshot.indexes?.length ?? 0,
    views: snapshot.views?.length ?? 0,
    policies: snapshot.policies?.length ?? 0,
    columnAcls: snapshot.column_acls?.length ?? 0,
    sequenceOwnership: snapshot.sequence_ownership?.length ?? 0,
    routines: snapshot.routines?.length ?? 0,
    aggregates: snapshot.aggregates?.length ?? 0,
    triggers: snapshot.triggers?.length ?? 0,
    sequences: snapshot.sequences?.length ?? 0,
    extensions: getComparableExtensionSnapshot(snapshot.extensions ?? []).length,
  }
}

export const CATALOG_SNAPSHOT_SQL = `
SELECT jsonb_build_object(
  'object_owners', COALESCE((
    SELECT jsonb_agg(jsonb_build_array(
      object_kind, schema_name, object_name, owner_name
    ) ORDER BY object_kind, schema_name, object_name, owner_name)
    FROM (
      SELECT
        'schema'::text AS object_kind,
        n.nspname AS schema_name,
        ''::text AS object_name,
        pg_get_userbyid(n.nspowner) AS owner_name
      FROM pg_namespace AS n
      WHERE n.nspname IN ('public', 'private')

      UNION ALL

      SELECT
        'relation'::text,
        n.nspname,
        c.relname || ':' || c.relkind::text,
        pg_get_userbyid(c.relowner)
      FROM pg_class AS c
      JOIN pg_namespace AS n ON n.oid = c.relnamespace
      WHERE n.nspname IN ('public', 'private')
        AND c.relkind IN ('r', 'p', 'v', 'm', 'f', 'S')

      UNION ALL

      SELECT
        'type'::text,
        n.nspname,
        t.typname || ':' || t.typtype::text,
        pg_get_userbyid(t.typowner)
      FROM pg_type AS t
      JOIN pg_namespace AS n ON n.oid = t.typnamespace
      WHERE n.nspname IN ('public', 'private')

      UNION ALL

      SELECT
        'routine'::text,
        n.nspname,
        p.proname || '(' || pg_get_function_identity_arguments(p.oid) || '):' || p.prokind::text,
        pg_get_userbyid(p.proowner)
      FROM pg_proc AS p
      JOIN pg_namespace AS n ON n.oid = p.pronamespace
      WHERE n.nspname IN ('public', 'private')

      UNION ALL

      SELECT
        'extension'::text,
        n.nspname,
        e.extname,
        pg_get_userbyid(e.extowner)
      FROM pg_extension AS e
      JOIN pg_namespace AS n ON n.oid = e.extnamespace
      WHERE n.nspname IN ('public', 'private', 'extensions')

      UNION ALL

      SELECT
        'publication'::text,
        ''::text,
        p.pubname,
        pg_get_userbyid(p.pubowner)
      FROM pg_publication AS p

      UNION ALL

      SELECT
        'event_trigger'::text,
        ''::text,
        e.evtname,
        pg_get_userbyid(e.evtowner)
      FROM pg_event_trigger AS e
    ) AS owners
  ), '[]'::jsonb),
  'relations', COALESCE((
    SELECT jsonb_agg(jsonb_build_array(
      n.nspname, c.relname, c.relkind, c.relpersistence, c.relispartition,
      c.relrowsecurity, c.relforcerowsecurity
    ) ORDER BY n.nspname, c.relname)
    FROM pg_class AS c
    JOIN pg_namespace AS n ON n.oid = c.relnamespace
    WHERE n.nspname IN ('public', 'private')
      AND c.relkind IN ('r', 'p', 'v', 'm', 'f')
  ), '[]'::jsonb),
  'columns', COALESCE((
    SELECT jsonb_agg(jsonb_build_array(
      n.nspname, c.relname, a.attnum, a.attname,
      pg_catalog.format_type(a.atttypid, a.atttypmod),
      a.attnotnull, a.attidentity, a.attgenerated,
      COALESCE(pg_get_expr(d.adbin, d.adrelid), '')
    ) ORDER BY n.nspname, c.relname, a.attnum)
    FROM pg_attribute AS a
    JOIN pg_class AS c ON c.oid = a.attrelid
    JOIN pg_namespace AS n ON n.oid = c.relnamespace
    LEFT JOIN pg_attrdef AS d ON d.adrelid = c.oid AND d.adnum = a.attnum
    WHERE n.nspname IN ('public', 'private')
      AND c.relkind IN ('r', 'p', 'v', 'm', 'f')
      AND a.attnum > 0 AND NOT a.attisdropped
  ), '[]'::jsonb),
  'types', COALESCE((
    SELECT jsonb_agg(jsonb_build_array(
      n.nspname, t.typname, t.typtype, pg_catalog.format_type(t.oid, NULL)
    ) ORDER BY n.nspname, t.typname)
    FROM pg_type AS t
    JOIN pg_namespace AS n ON n.oid = t.typnamespace
    WHERE n.nspname IN ('public', 'private')
      AND t.typtype IN ('e', 'd', 'r')
  ), '[]'::jsonb),
  'enum_labels', COALESCE((
    SELECT jsonb_agg(jsonb_build_array(
      n.nspname, t.typname, e.enumsortorder, e.enumlabel
    ) ORDER BY n.nspname, t.typname, e.enumsortorder)
    FROM pg_enum AS e
    JOIN pg_type AS t ON t.oid = e.enumtypid
    JOIN pg_namespace AS n ON n.oid = t.typnamespace
    WHERE n.nspname IN ('public', 'private')
  ), '[]'::jsonb),
  'constraints', COALESCE((
    SELECT jsonb_agg(jsonb_build_array(
      n.nspname, c.relname, con.conname, con.contype,
      con.convalidated, con.condeferrable, con.condeferred,
      pg_get_constraintdef(con.oid, true)
    ) ORDER BY n.nspname, c.relname, con.conname)
    FROM pg_constraint AS con
    JOIN pg_class AS c ON c.oid = con.conrelid
    JOIN pg_namespace AS n ON n.oid = c.relnamespace
    WHERE n.nspname IN ('public', 'private')
  ), '[]'::jsonb),
  'indexes', COALESCE((
    SELECT jsonb_agg(jsonb_build_array(
      schemaname, tablename, indexname, indexdef
    ) ORDER BY schemaname, tablename, indexname)
    FROM pg_indexes
    WHERE schemaname IN ('public', 'private')
  ), '[]'::jsonb),
  'views', COALESCE((
    SELECT jsonb_agg(jsonb_build_array(
      n.nspname, c.relname, pg_get_viewdef(c.oid, true)
    ) ORDER BY n.nspname, c.relname)
    FROM pg_class AS c
    JOIN pg_namespace AS n ON n.oid = c.relnamespace
    WHERE n.nspname IN ('public', 'private') AND c.relkind IN ('v', 'm')
  ), '[]'::jsonb),
  'policies', COALESCE((
    SELECT jsonb_agg(jsonb_build_array(
      schemaname, tablename, policyname, permissive,
      ARRAY(SELECT role_name FROM unnest(roles) AS role_name ORDER BY role_name),
      cmd, COALESCE(qual, ''), COALESCE(with_check, '')
    ) ORDER BY schemaname, tablename, policyname)
    FROM pg_policies
    WHERE schemaname IN ('public', 'private')
  ), '[]'::jsonb),
  'routines', COALESCE((
    SELECT jsonb_agg(jsonb_build_array(
      n.nspname, p.proname, pg_get_function_identity_arguments(p.oid),
      pg_get_function_result(p.oid), p.prokind, p.prosecdef,
      p.provolatile, p.proparallel, COALESCE(p.proconfig, ARRAY[]::text[]),
      pg_get_functiondef(p.oid)
    ) ORDER BY n.nspname, p.proname, pg_get_function_identity_arguments(p.oid))
    FROM pg_proc AS p
    JOIN pg_namespace AS n ON n.oid = p.pronamespace
    WHERE n.nspname IN ('public', 'private') AND p.prokind IN ('f', 'p')
  ), '[]'::jsonb),
  'aggregates', COALESCE((
    SELECT jsonb_agg(jsonb_build_array(
      n.nspname, p.proname, pg_get_function_identity_arguments(p.oid),
      a.aggkind, a.aggnumdirectargs, a.aggtransfn::regprocedure::text,
      a.aggfinalfn::regprocedure::text, a.aggcombinefn::regprocedure::text,
      a.aggserialfn::regprocedure::text, a.aggdeserialfn::regprocedure::text,
      a.aggtranstype::regtype::text, a.aggtransspace, a.agginitval,
      a.aggmtransfn::regprocedure::text, a.aggminvtransfn::regprocedure::text,
      a.aggmfinalfn::regprocedure::text, a.aggmtranstype::regtype::text,
      a.aggmtransspace, a.aggminitval
    ) ORDER BY n.nspname, p.proname, pg_get_function_identity_arguments(p.oid))
    FROM pg_aggregate AS a
    JOIN pg_proc AS p ON p.oid = a.aggfnoid
    JOIN pg_namespace AS n ON n.oid = p.pronamespace
    WHERE n.nspname IN ('public', 'private')
  ), '[]'::jsonb),
  'triggers', COALESCE((
    SELECT jsonb_agg(jsonb_build_array(
      n.nspname, c.relname, t.tgname, t.tgenabled,
      pg_get_triggerdef(t.oid, true)
    ) ORDER BY n.nspname, c.relname, t.tgname)
    FROM pg_trigger AS t
    JOIN pg_class AS c ON c.oid = t.tgrelid
    JOIN pg_namespace AS n ON n.oid = c.relnamespace
    WHERE n.nspname IN ('public', 'private') AND NOT t.tgisinternal
  ), '[]'::jsonb),
  'sequences', COALESCE((
    SELECT jsonb_agg(jsonb_build_array(
      n.nspname, c.relname, s.seqtypid::regtype::text,
      s.seqstart, s.seqincrement, s.seqmin, s.seqmax,
      s.seqcache, s.seqcycle
    ) ORDER BY n.nspname, c.relname)
    FROM pg_sequence AS s
    JOIN pg_class AS c ON c.oid = s.seqrelid
    JOIN pg_namespace AS n ON n.oid = c.relnamespace
    WHERE n.nspname IN ('public', 'private')
  ), '[]'::jsonb),
  'sequence_ownership', COALESCE((
    SELECT jsonb_agg(jsonb_build_array(
      seq_schema.nspname, seq.relname,
      table_schema.nspname, tbl.relname,
      d.refobjsubid, d.deptype
    ) ORDER BY seq_schema.nspname, seq.relname,
      table_schema.nspname, tbl.relname, d.refobjsubid, d.deptype)
    FROM pg_depend AS d
    JOIN pg_class AS seq
      ON seq.oid = d.objid
      AND d.classid = 'pg_class'::regclass
      AND seq.relkind = 'S'
    JOIN pg_namespace AS seq_schema ON seq_schema.oid = seq.relnamespace
    JOIN pg_class AS tbl
      ON tbl.oid = d.refobjid
      AND d.refclassid = 'pg_class'::regclass
    JOIN pg_namespace AS table_schema ON table_schema.oid = tbl.relnamespace
    WHERE seq_schema.nspname IN ('public', 'private')
      AND d.deptype IN ('a', 'i')
  ), '[]'::jsonb),
  'extensions', COALESCE((
    SELECT jsonb_agg(jsonb_build_array(
      e.extname, e.extversion, n.nspname, pg_get_userbyid(e.extowner)
    ) ORDER BY e.extname)
    FROM pg_extension AS e
    JOIN pg_namespace AS n ON n.oid = e.extnamespace
  ), '[]'::jsonb),
  'relation_acls', COALESCE((
    SELECT jsonb_agg(jsonb_build_array(
      n.nspname, c.relname,
      CASE WHEN acl.grantee = 0 THEN 'PUBLIC' ELSE grantee.rolname END,
      acl.privilege_type, acl.is_grantable
    ) ORDER BY n.nspname, c.relname, grantee_name, acl.privilege_type)
    FROM pg_class AS c
    JOIN pg_namespace AS n ON n.oid = c.relnamespace
    CROSS JOIN LATERAL aclexplode(COALESCE(
      c.relacl,
      acldefault(CASE WHEN c.relkind = 'S' THEN 'S'::"char" ELSE 'r'::"char" END, c.relowner)
    )) AS acl
    LEFT JOIN pg_roles AS grantee ON grantee.oid = acl.grantee
    CROSS JOIN LATERAL (
      SELECT CASE WHEN acl.grantee = 0 THEN 'PUBLIC' ELSE grantee.rolname END AS grantee_name
    ) AS role_name
    WHERE n.nspname IN ('public', 'private')
      AND c.relkind IN ('r', 'p', 'v', 'm', 'S')
      AND (acl.grantee = 0 OR grantee.rolname IN ('anon', 'authenticated', 'service_role'))
  ), '[]'::jsonb),

  'column_acls', COALESCE((
    SELECT jsonb_agg(jsonb_build_array(
      n.nspname, c.relname, a.attnum, a.attname,
      CASE WHEN acl.grantee = 0 THEN 'PUBLIC' ELSE grantee.rolname END,
      acl.privilege_type, acl.is_grantable
    ) ORDER BY n.nspname, c.relname, a.attnum,
      CASE WHEN acl.grantee = 0 THEN 'PUBLIC' ELSE grantee.rolname END,
      acl.privilege_type)
    FROM pg_attribute AS a
    JOIN pg_class AS c ON c.oid = a.attrelid
    JOIN pg_namespace AS n ON n.oid = c.relnamespace
    CROSS JOIN LATERAL aclexplode(a.attacl) AS acl
    LEFT JOIN pg_roles AS grantee ON grantee.oid = acl.grantee
    WHERE n.nspname IN ('public', 'private')
      AND c.relkind IN ('r', 'p', 'v', 'm', 'f')
      AND a.attnum > 0 AND NOT a.attisdropped
      AND (acl.grantee = 0 OR grantee.rolname IN ('anon', 'authenticated', 'service_role'))
  ), '[]'::jsonb),
  'function_acls', COALESCE((
    SELECT jsonb_agg(jsonb_build_array(
      n.nspname, p.proname, pg_get_function_identity_arguments(p.oid),
      CASE WHEN acl.grantee = 0 THEN 'PUBLIC' ELSE grantee.rolname END,
      acl.privilege_type, acl.is_grantable
    ) ORDER BY n.nspname, p.proname, pg_get_function_identity_arguments(p.oid), grantee_name, acl.privilege_type)
    FROM pg_proc AS p
    JOIN pg_namespace AS n ON n.oid = p.pronamespace
    CROSS JOIN LATERAL aclexplode(COALESCE(p.proacl, acldefault('f'::"char", p.proowner))) AS acl
    LEFT JOIN pg_roles AS grantee ON grantee.oid = acl.grantee
    CROSS JOIN LATERAL (
      SELECT CASE WHEN acl.grantee = 0 THEN 'PUBLIC' ELSE grantee.rolname END AS grantee_name
    ) AS role_name
    WHERE n.nspname IN ('public', 'private')
      AND p.prokind IN ('f', 'p', 'a')
      AND (acl.grantee = 0 OR grantee.rolname IN ('anon', 'authenticated', 'service_role'))
  ), '[]'::jsonb),
  'type_acls', COALESCE((
    SELECT jsonb_agg(jsonb_build_array(
      n.nspname, t.typname,
      CASE WHEN acl.grantee = 0 THEN 'PUBLIC' ELSE grantee.rolname END,
      acl.privilege_type, acl.is_grantable
    ) ORDER BY n.nspname, t.typname,
      CASE WHEN acl.grantee = 0 THEN 'PUBLIC' ELSE grantee.rolname END,
      acl.privilege_type)
    FROM pg_type AS t
    JOIN pg_namespace AS n ON n.oid = t.typnamespace
    CROSS JOIN LATERAL aclexplode(COALESCE(
      t.typacl,
      acldefault('T'::"char", t.typowner)
    )) AS acl
    LEFT JOIN pg_roles AS grantee ON grantee.oid = acl.grantee
    WHERE n.nspname IN ('public', 'private')
      AND (acl.grantee = 0 OR grantee.rolname IN ('anon', 'authenticated', 'service_role'))
  ), '[]'::jsonb),
  'schema_acls', COALESCE((
    SELECT jsonb_agg(jsonb_build_array(
      n.nspname,
      CASE WHEN acl.grantee = 0 THEN 'PUBLIC' ELSE grantee.rolname END,
      acl.privilege_type, acl.is_grantable
    ) ORDER BY n.nspname, grantee_name, acl.privilege_type)
    FROM pg_namespace AS n
    CROSS JOIN LATERAL aclexplode(COALESCE(n.nspacl, acldefault('n'::"char", n.nspowner))) AS acl
    LEFT JOIN pg_roles AS grantee ON grantee.oid = acl.grantee
    CROSS JOIN LATERAL (
      SELECT CASE WHEN acl.grantee = 0 THEN 'PUBLIC' ELSE grantee.rolname END AS grantee_name
    ) AS role_name
    WHERE n.nspname IN ('public', 'private')
      AND (acl.grantee = 0 OR grantee.rolname IN ('anon', 'authenticated', 'service_role'))
  ), '[]'::jsonb),
  'default_acls', COALESCE((
    SELECT jsonb_agg(jsonb_build_array(
      owner.rolname, COALESCE(n.nspname, '<global>'), d.defaclobjtype,
      CASE WHEN acl.grantee = 0 THEN 'PUBLIC' ELSE grantee.rolname END,
      acl.privilege_type, acl.is_grantable
    ) ORDER BY owner.rolname, schema_name, d.defaclobjtype, grantee_name, acl.privilege_type)
    FROM pg_default_acl AS d
    JOIN pg_roles AS owner ON owner.oid = d.defaclrole
    LEFT JOIN pg_namespace AS n ON n.oid = d.defaclnamespace
    CROSS JOIN LATERAL aclexplode(d.defaclacl) AS acl
    LEFT JOIN pg_roles AS grantee ON grantee.oid = acl.grantee
    CROSS JOIN LATERAL (
      SELECT
        COALESCE(n.nspname, '<global>') AS schema_name,
        CASE WHEN acl.grantee = 0 THEN 'PUBLIC' ELSE grantee.rolname END AS grantee_name
    ) AS names
    WHERE owner.rolname = 'postgres'
      AND (d.defaclnamespace = 0 OR n.nspname IN ('public', 'private'))
      AND (acl.grantee = 0 OR grantee.rolname IN ('anon', 'authenticated', 'service_role'))
  ), '[]'::jsonb),
  'publications', COALESCE((
    SELECT jsonb_agg(jsonb_build_array(
      p.pubname, p.puballtables, p.pubinsert, p.pubupdate, p.pubdelete,
      p.pubtruncate,
      COALESCE((
        SELECT jsonb_agg(jsonb_build_array(pt.schemaname, pt.tablename) ORDER BY pt.schemaname, pt.tablename)
        FROM pg_publication_tables AS pt WHERE pt.pubname = p.pubname
      ), '[]'::jsonb)
    ) ORDER BY p.pubname)
    FROM pg_publication AS p
  ), '[]'::jsonb),
  'event_triggers', COALESCE((
    SELECT jsonb_agg(jsonb_build_array(
      e.evtname, e.evtevent, e.evtenabled,
      e.evtfoid::regprocedure::text, COALESCE(e.evttags, ARRAY[]::text[])
    ) ORDER BY e.evtname)
    FROM pg_event_trigger AS e
  ), '[]'::jsonb)
)::text;
`

function redact(raw, rawUrl) {
  let safe = String(raw || 'PostgreSQL command failed without diagnostic output.')
  try {
    const parsed = new URL(rawUrl)
    safe = safe.replaceAll(parsed.href, '[REDACTED DATABASE URL]')
    if (parsed.password) safe = safe.replaceAll(parsed.password, '[REDACTED]')
  } catch {
    // The caller-provided string is not a valid URL; do not print it.
  }
  return safe.slice(-1600)
}

function runPsql(rawUrl, args, { encoding = 'utf8', maxBuffer = 32 * 1024 * 1024 } = {}) {
  const result = spawnSync('psql', [
    '--no-psqlrc',
    '--set=ON_ERROR_STOP=1',
    '--dbname',
    rawUrl,
    ...args,
  ], {
    cwd: webDirectory,
    encoding,
    maxBuffer,
    env: { ...process.env, PGCONNECT_TIMEOUT: '15' },
  })

  if (result.error) {
    throw new Error('Could not start the PostgreSQL client. Install the PostgreSQL client package.')
  }
  if (result.status !== 0) {
    throw new Error('PostgreSQL command failed: ' + redact(result.stderr || result.stdout, rawUrl))
  }
  return result
}

function readServerMajor(rawUrl) {
  const result = runPsql(rawUrl, ['--tuples-only', '--no-align', '--command', 'SHOW server_version_num;'])
  const version = Number.parseInt(String(result.stdout || '').trim(), 10)
  if (!Number.isInteger(version) || version < 10000) {
    throw new Error('PostgreSQL returned an invalid server_version_num.')
  }
  return Math.floor(version / 10000)
}

function readCatalogSnapshot(rawUrl) {
  const result = runPsql(rawUrl, ['--tuples-only', '--no-align', '--command', CATALOG_SNAPSHOT_SQL])
  try {
    const parsed = JSON.parse(String(result.stdout || '').trim())
    const required = [
      'object_owners', 'relations', 'columns', 'types', 'enum_labels', 'constraints', 'indexes',
      'views', 'policies', 'routines', 'aggregates', 'triggers', 'sequences', 'extensions',
      'sequence_ownership', 'relation_acls', 'column_acls', 'type_acls', 'function_acls', 'schema_acls', 'default_acls', 'publications', 'event_triggers',
    ]
    if (!parsed || typeof parsed !== 'object'
      || required.some((key) => !Array.isArray(parsed[key]))) {
      throw new Error('The catalog snapshot is missing required catalog inventories.')
    }
    return parsed
  } catch {
    throw new Error('PostgreSQL did not return a valid catalog snapshot.')
  }
}

export function isSupabasePlatformBaseline(snapshot) {
  return snapshot?.authUsersTable === true
    && snapshot.authUidFunction === true
    && snapshot.storageSchema === true
    && snapshot.authUsersEmpty === true
    && Array.isArray(snapshot.roles)
    && ['anon', 'authenticated', 'service_role'].every((role) => snapshot.roles.includes(role))
}

function assertSupabasePlatformBaseline(rawUrl) {
  const result = runPsql(rawUrl, [
    '--tuples-only',
    '--no-align',
    '--command',
    `SELECT jsonb_build_object(
      'authUsersTable', to_regclass('auth.users') IS NOT NULL,
      'authUidFunction', to_regprocedure('auth.uid()') IS NOT NULL,
      'storageSchema', to_regnamespace('storage') IS NOT NULL,
      'authUsersEmpty', NOT EXISTS (SELECT 1 FROM auth.users),
      'roles', COALESCE((
        SELECT jsonb_agg(rolname ORDER BY rolname)
          FROM pg_roles
         WHERE rolname IN ('anon', 'authenticated', 'service_role')
      ), '[]'::jsonb)
    )::text;`,
  ])

  let snapshot
  try {
    snapshot = JSON.parse(String(result.stdout || '').trim())
  } catch {
    throw new Error('The disposable Supabase platform baseline returned an invalid catalog check.')
  }
  if (!isSupabasePlatformBaseline(snapshot)) {
    throw new Error('The disposable target is missing the Supabase platform baseline or contains an Auth user; refusing schema restore.')
  }
}
function assertPristineTarget(rawUrl) {
  const result = runPsql(rawUrl, [
    '--tuples-only',
    '--no-align',
    '--command',
    `SELECT count(*)::integer
       FROM pg_class AS c
       JOIN pg_namespace AS n ON n.oid = c.relnamespace
      WHERE n.nspname IN ('public', 'private')
        AND c.relkind IN ('r', 'p', 'v', 'm', 'f')
        AND NOT (n.nspname = 'public' AND c.relname = 'schema_migrations');`,
  ])
  const count = Number.parseInt(String(result.stdout || '').trim(), 10)
  if (count !== 0) {
    throw new Error('The ephemeral target is not pristine; refusing to restore over existing application relations.')
  }
}

export function getTargetPreparationStatements(schemaSql) {
  if (typeof schemaSql !== 'string' || schemaSql.trim() === '') {
    throw new Error('The verified schema SQL is required to prepare the disposable restore target.')
  }

  const statements = [
    // Supabase warns that a new target database can grant broader defaults
    // than the source dump. Clear API-role defaults before restoring;
    // explicit source grants/default ACLs in schema.sql are then reapplied.
    'ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated, service_role',
    'ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM anon, authenticated, service_role',
    'ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon, authenticated, service_role',
  ]

  // Preserve the image's platform-owned public schema and its
  // supabase_admin default ACLs. The schema dump emits CREATE SCHEMA IF NOT
  // EXISTS, so it can safely apply source ownership/ACL statements to the
  // existing schema. Remove only the image template's migration marker table.
  statements.push('DROP TABLE IF EXISTS public.schema_migrations')

  if (/CREATE\s+SCHEMA\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:"private"|private)(?:\s|;)/i.test(schemaSql)) {
    statements.push('DROP SCHEMA IF EXISTS private CASCADE')
  }

  // Remove the template publication only when the source dump will recreate it.
  if (/CREATE\s+PUBLICATION\s+("?supabase_realtime"?)/i.test(schemaSql)) {
    statements.push('DROP PUBLICATION IF EXISTS supabase_realtime')
  }

  return statements
}

function prepareTarget(rawUrl, schemaPath, sourceExtensions, targetExtensions) {
  const schemaSql = readFileSync(schemaPath, 'utf8')
  const statements = [
    ...getTargetPreparationStatements(schemaSql),
    ...getExtensionPreparationStatements(sourceExtensions, targetExtensions),
  ]
  runPsql(rawUrl, ['--command', statements.join('; ')])
}

function applySchema(rawUrl, schemaPath) {
  const result = spawnSync('psql', [
    '--no-psqlrc',
    '--set=ON_ERROR_STOP=1',
    '--dbname',
    rawUrl,
    '--file',
    schemaPath,
  ], {
    cwd: webDirectory,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
    env: { ...process.env, PGCONNECT_TIMEOUT: '15' },
  })

  if (result.error) throw new Error('Could not start psql to restore the canonical QA schema.')
  if (result.status !== 0) {
    throw new Error('QA schema restore failed: ' + redact(result.stderr || result.stdout, rawUrl))
  }
}

function ensurePrivateDirectory(path) {
  const stat = lstatSync(path)
  if (!stat.isDirectory() || stat.isSymbolicLink()) {
    throw new Error('The restore workspace must be a real, non-symlink directory.')
  }
  chmodSync(path, 0o700)
  if ((lstatSync(path).mode & 0o077) !== 0) {
    throw new Error('The restore workspace permissions must be 0700.')
  }
}


export const QA_SECURITY_DRILL_MIGRATIONS = [
  'supabase/migrations/20261231120000_enable_rls_private_phone_search_hmac_keys.sql',
  'supabase/migrations/20261231130000_create_system_health_runs.sql',
  'supabase/migrations/20261231140000_harden_public_table_and_sequence_privileges.sql',
]

export const QA_SECURITY_DRILL_TESTS = [
  'supabase/tests/phone-search-privacy.test.sql',
  'supabase/tests/system-health-runs-privacy.test.sql',
  'supabase/tests/public-table-acl-hardening.test.sql',
]

export function validateQaSecurityDrillPlan(migrations = QA_SECURITY_DRILL_MIGRATIONS, tests = QA_SECURITY_DRILL_TESTS) {
  const same = (actual, expected) =>
    Array.isArray(actual)
    && actual.length === expected.length
    && actual.every((path, index) => path === expected[index])

  if (!same(migrations, QA_SECURITY_DRILL_MIGRATIONS)) {
    throw new Error('The isolated QA drill accepts only the three reviewed, ordered security migrations.')
  }
  if (!same(tests, QA_SECURITY_DRILL_TESTS)) {
    throw new Error('The isolated QA drill accepts only the reviewed, read-only pgTAP test files.')
  }
  return { migrations: [...QA_SECURITY_DRILL_MIGRATIONS], tests: [...QA_SECURITY_DRILL_TESTS] }
}

function assertApplicationTablesEmpty(rawUrl) {
  const query = [
    'DO $eah_empty
  sourceUrl,
  targetUrl,
  backupRootDirectory,
  getServerMajor = readServerMajor,
  readSnapshot = readCatalogSnapshot,
  restoreSchema = applySchema,
  prepare = prepareTarget,
  assertPristine = assertPristineTarget,
  securityMigrations = QA_SECURITY_DRILL_MIGRATIONS,
  securityTests = QA_SECURITY_DRILL_TESTS,
  assertEmptyTables = assertApplicationTablesEmpty,
  applyMigrations = applyApprovedSecurityMigrations,
  runTests = runApprovedPgTapTests,
} = {}) {
  const securityPlan = validateQaSecurityDrillPlan(securityMigrations, securityTests)
  validateEphemeralTargetUrl(targetUrl)
  if (getServerMajor(targetUrl) !== EAH_QA_POSTGRES_MAJOR_VERSION) {
    throw new Error('The disposable restore target must be PostgreSQL 17.')
  }

  const sourceDirectory = backupRootDirectory
    ? validateRestoreWorkspacePath(backupRootDirectory)
    : mkdtempSync(resolve(tmpdir(), 'eah-qa-restore-drill-'))
  if (backupRootDirectory) mkdirSync(sourceDirectory, { recursive: true, mode: 0o700 })
  // lstat must reject a pre-existing symlink before chmod can follow it.
  ensurePrivateDirectory(sourceDirectory)

  let exportResult
  try {
    exportResult = await createQaBackup({
      databaseUrl: sourceUrl,
      backupRootDirectory: sourceDirectory,
      includeRoles: false,
      includeData: false,
    })

    if (exportResult.projectRef !== EAH_QA_PROJECT_REF
      || exportResult.manifest.postgres_major_version !== EAH_QA_POSTGRES_MAJOR_VERSION
      || exportResult.manifest.roles_included !== false
      || exportResult.manifest.data_included !== false
      || exportResult.manifest.auth_schema_included !== false
      || exportResult.manifest.storage_schema_included !== false
      || exportResult.manifest.storage_object_bytes_included !== false) {
      throw new Error('The QA schema-only export does not match the expected source and exclusion contract.')
    }

    const files = getSchemaOnlyExportFiles(exportResult.files)
    const schemaPath = resolve(exportResult.backupDirectory, 'schema.sql')
    verifySchemaExportFile(files[0], schemaPath)
    assertNoUnsupportedDatabaseRoles(sourceUrl)
    assertNoVaultDependencies(sourceUrl)
    assertSupportedCatalogFeatures(sourceUrl)
    const sourceSnapshot = readSnapshot(sourceUrl)

    assertSupabasePlatformBaseline(targetUrl)
    assertPristine(targetUrl)
    const targetBaselineSnapshot = readSnapshot(targetUrl)
    prepare(targetUrl, schemaPath, sourceSnapshot.extensions, targetBaselineSnapshot.extensions)
    restoreSchema(targetUrl, schemaPath)

    const restoredSnapshot = readSnapshot(targetUrl)
    const comparison = compareCatalogSnapshots(sourceSnapshot, restoredSnapshot)
    if (!comparison.equal) {
      throw new Error('The schema-only restore does not match the source catalog in: ' + comparison.differences.join(', '))
    }

    // A schema-only restore must remain data-empty before and after every test.
    // All new migrations and pgTAP checks run only on this disposable loopback target.
    assertEmptyTables(targetUrl)
    applyMigrations(targetUrl, securityPlan.migrations)
    assertEmptyTables(targetUrl)
    runTests(targetUrl, securityPlan.tests)
    assertEmptyTables(targetUrl)

    const disabledRls = comparison.disabledRlsRelations
    const summaryLines = [
      '## QA schema-only restore drill',
      '',
      '- Result: **PASS** — restored PostgreSQL catalog matches the source snapshot exactly.',
      '- Source: dedicated QA project ' + EAH_QA_PROJECT_REF + '.',
      '- Target: disposable PostgreSQL ' + EAH_QA_POSTGRES_MAJOR_VERSION + ' container; no persistent volume.',
      '- Schema export: ' + files[0].bytes + ' bytes; SHA-256 `' + files[0].sha256 + '`.',
      '- Catalog inventories: `' + JSON.stringify(comparison.sourceCounts) + '`.',
      '- QA export exclusions: roles, application row data, Auth/Storage schemas and records, passwords, sessions, tokens and Storage bytes.',
      '- Target platform baseline: seeded by the pinned Supabase image; auth.users is verified empty before restore.',
      '- Disabled RLS relations preserved in the restore: ' + String(disabledRls.length) + '.',
      '- Applied only to the disposable target: ' + securityPlan.migrations.join(', ') + '.',
      '- Ran read-only pgTAP assertions only on the disposable target: ' + securityPlan.tests.join(', ') + '.',
      '- Verified every public/private application table remained empty before migrations, between migrations and tests, and after all tests.',
      ...(disabledRls.length > 0
        ? ['- Separate security review required: ' + disabledRls.join(', ') + '.']
        : []),
    ]
    process.stdout.write(summaryLines.join('\n') + '\n')
    if (process.env.GITHUB_STEP_SUMMARY) {
      appendFileSync(process.env.GITHUB_STEP_SUMMARY, summaryLines.join('\n') + '\n', 'utf8')
    }

    return {
      projectRef: EAH_QA_PROJECT_REF,
      postgresMajorVersion: EAH_QA_POSTGRES_MAJOR_VERSION,
      schema: files[0],
      counts: comparison.sourceCounts,
      disabledRlsRelations: disabledRls,
      appliedMigrations: securityPlan.migrations,
      tests: securityPlan.tests,
      applicationRowsRemainEmpty: true,
      equal: true,
    }
  } finally {
    // sourceDirectory is a dedicated runner-temp workspace owned by this drill.
    // Remove the whole tree whether export or restore succeeded or failed.
    rmSync(sourceDirectory, { recursive: true, force: true })
  }
}

async function main() {
  await runQaEphemeralRestoreDrill({
    sourceUrl: process.env.EAH_QA_DATABASE_URL,
    targetUrl: process.env.EAH_QA_RESTORE_TARGET_URL,
    backupRootDirectory: process.env.EAH_QA_RESTORE_ROOT,
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    process.stderr.write(
      '[qa:ephemeral-restore] Stopped safely: ' +
      (error instanceof Error ? error.message : 'Unknown error') +
      '\n',
    )
    process.exitCode = 1
  })
}
,
    'DECLARE',
    '  item record;',
    '  row_count bigint;',
    'BEGIN',
    '  FOR item IN',
    '    SELECT namespace.nspname AS schema_name, relation.relname AS table_name',
    '    FROM pg_catalog.pg_class AS relation',
    '    JOIN pg_catalog.pg_namespace AS namespace ON namespace.oid = relation.relnamespace',
    "    WHERE namespace.nspname IN ('public', 'private')",
    "      AND relation.relkind IN ('r', 'p')",
    "      AND relation.relname <> 'schema_migrations'",
    '    ORDER BY namespace.nspname, relation.relname',
    '  LOOP',
    "    EXECUTE format('SELECT count(*) FROM %I.%I', item.schema_name, item.table_name) INTO row_count;",
    '    IF row_count <> 0 THEN',
    "      RAISE EXCEPTION 'isolated_application_table_not_empty: %.% has % row(s)', item.schema_name, item.table_name, row_count;",
    '    END IF;',
    '  END LOOP;',
    'END',
    '$eah_empty$;',
  ].join('\n')
  runPsql(rawUrl, ['--set=ON_ERROR_STOP=1', '--command', query])
}

function runApprovedSqlFiles(rawUrl, files, expectedFiles, kind) {
  if (!Array.isArray(files) || files.length !== expectedFiles.length
      || files.some((path, index) => path !== expectedFiles[index])) {
    throw new Error('The isolated QA drill received an unapproved ' + kind + ' inventory.')
  }

  for (const relativePath of files) {
    const absolutePath = resolve(webDirectory, relativePath)
    const stat = lstatSync(absolutePath)
    if (!stat.isFile() || stat.isSymbolicLink()) {
      throw new Error('An approved ' + kind + ' file is missing or is not a regular file: ' + relativePath)
    }
    process.stdout.write('Running on disposable target only: ' + relativePath + '\n')
    runPsql(rawUrl, ['--set=ON_ERROR_STOP=1', '--file', absolutePath], {
      maxBuffer: 8 * 1024 * 1024,
    })
  }
}

function applyApprovedSecurityMigrations(rawUrl, migrations = QA_SECURITY_DRILL_MIGRATIONS) {
  validateQaSecurityDrillPlan(migrations, QA_SECURITY_DRILL_TESTS)
  runApprovedSqlFiles(rawUrl, migrations, QA_SECURITY_DRILL_MIGRATIONS, 'security migration')
}

function runApprovedPgTapTests(rawUrl, tests = QA_SECURITY_DRILL_TESTS) {
  validateQaSecurityDrillPlan(QA_SECURITY_DRILL_MIGRATIONS, tests)
  const result = spawnSync('supabase', [
    'test',
    'db',
    ...tests,
    '--db-url',
    rawUrl,
  ], {
    cwd: webDirectory,
    encoding: 'utf8',
    maxBuffer: 8 * 1024 * 1024,
    env: { ...process.env, PGCONNECT_TIMEOUT: '15' },
  })

  if (result.error) {
    throw new Error('Could not start the pinned Supabase CLI to run the isolated pgTAP suite.')
  }
  if (result.status !== 0) {
    throw new Error('The isolated pgTAP security suite failed: ' + redact(result.stderr || result.stdout, rawUrl))
  }
  if (result.stdout) process.stdout.write(result.stdout)
}

export async function runQaEphemeralRestoreDrill({
  sourceUrl,
  targetUrl,
  backupRootDirectory,
  getServerMajor = readServerMajor,
  readSnapshot = readCatalogSnapshot,
  restoreSchema = applySchema,
  prepare = prepareTarget,
  assertPristine = assertPristineTarget,
} = {}) {
  validateEphemeralTargetUrl(targetUrl)
  if (getServerMajor(targetUrl) !== EAH_QA_POSTGRES_MAJOR_VERSION) {
    throw new Error('The disposable restore target must be PostgreSQL 17.')
  }

  const sourceDirectory = backupRootDirectory
    ? validateRestoreWorkspacePath(backupRootDirectory)
    : mkdtempSync(resolve(tmpdir(), 'eah-qa-restore-drill-'))
  if (backupRootDirectory) mkdirSync(sourceDirectory, { recursive: true, mode: 0o700 })
  // lstat must reject a pre-existing symlink before chmod can follow it.
  ensurePrivateDirectory(sourceDirectory)

  let exportResult
  try {
    exportResult = await createQaBackup({
      databaseUrl: sourceUrl,
      backupRootDirectory: sourceDirectory,
      includeRoles: false,
      includeData: false,
    })

    if (exportResult.projectRef !== EAH_QA_PROJECT_REF
      || exportResult.manifest.postgres_major_version !== EAH_QA_POSTGRES_MAJOR_VERSION
      || exportResult.manifest.roles_included !== false
      || exportResult.manifest.data_included !== false
      || exportResult.manifest.auth_schema_included !== false
      || exportResult.manifest.storage_schema_included !== false
      || exportResult.manifest.storage_object_bytes_included !== false) {
      throw new Error('The QA schema-only export does not match the expected source and exclusion contract.')
    }

    const files = getSchemaOnlyExportFiles(exportResult.files)
    const schemaPath = resolve(exportResult.backupDirectory, 'schema.sql')
    verifySchemaExportFile(files[0], schemaPath)
    assertNoUnsupportedDatabaseRoles(sourceUrl)
    assertNoVaultDependencies(sourceUrl)
    assertSupportedCatalogFeatures(sourceUrl)
    const sourceSnapshot = readSnapshot(sourceUrl)

    assertSupabasePlatformBaseline(targetUrl)
    assertPristine(targetUrl)
    const targetBaselineSnapshot = readSnapshot(targetUrl)
    prepare(targetUrl, schemaPath, sourceSnapshot.extensions, targetBaselineSnapshot.extensions)
    restoreSchema(targetUrl, schemaPath)

    const restoredSnapshot = readSnapshot(targetUrl)
    const comparison = compareCatalogSnapshots(sourceSnapshot, restoredSnapshot)
    if (!comparison.equal) {
      throw new Error('The schema-only restore does not match the source catalog in: ' + comparison.differences.join(', '))
    }

    const disabledRls = comparison.disabledRlsRelations
    const summaryLines = [
      '## QA schema-only restore drill',
      '',
      '- Result: **PASS** — restored PostgreSQL catalog matches the source snapshot exactly.',
      '- Source: dedicated QA project ' + EAH_QA_PROJECT_REF + '.',
      '- Target: disposable PostgreSQL ' + EAH_QA_POSTGRES_MAJOR_VERSION + ' container; no persistent volume.',
      '- Schema export: ' + files[0].bytes + ' bytes; SHA-256 `' + files[0].sha256 + '`.',
      '- Catalog inventories: `' + JSON.stringify(comparison.sourceCounts) + '`.',
      '- QA export exclusions: roles, application row data, Auth/Storage schemas and records, passwords, sessions, tokens and Storage bytes.',
      '- Target platform baseline: seeded by the pinned Supabase image; auth.users is verified empty before restore.',
      '- Disabled RLS relations preserved in the restore: ' + String(disabledRls.length) + '.',
      ...(disabledRls.length > 0
        ? ['- Separate security review required: ' + disabledRls.join(', ') + '.']
        : []),
    ]
    process.stdout.write(summaryLines.join('\n') + '\n')
    if (process.env.GITHUB_STEP_SUMMARY) {
      appendFileSync(process.env.GITHUB_STEP_SUMMARY, summaryLines.join('\n') + '\n', 'utf8')
    }

    return {
      projectRef: EAH_QA_PROJECT_REF,
      postgresMajorVersion: EAH_QA_POSTGRES_MAJOR_VERSION,
      schema: files[0],
      counts: comparison.sourceCounts,
      disabledRlsRelations: disabledRls,
      equal: true,
    }
  } finally {
    // sourceDirectory is a dedicated runner-temp workspace owned by this drill.
    // Remove the whole tree whether export or restore succeeded or failed.
    rmSync(sourceDirectory, { recursive: true, force: true })
  }
}

async function main() {
  await runQaEphemeralRestoreDrill({
    sourceUrl: process.env.EAH_QA_DATABASE_URL,
    targetUrl: process.env.EAH_QA_RESTORE_TARGET_URL,
    backupRootDirectory: process.env.EAH_QA_RESTORE_ROOT,
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    process.stderr.write(
      '[qa:ephemeral-restore] Stopped safely: ' +
      (error instanceof Error ? error.message : 'Unknown error') +
      '\n',
    )
    process.exitCode = 1
  })
}
