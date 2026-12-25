import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { appendFileSync, readFileSync, rmSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { tmpdir } from 'node:os'
import { createQaBackup, EAH_QA_PROJECT_REF, EAH_QA_POSTGRES_MAJOR_VERSION } from './backup-qa.mjs'

const webDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const repositoryRoot = resolve(webDirectory, '..')
const workflowPath = resolve(repositoryRoot, '.github/workflows/quality.yml')
const auditPath = resolve(webDirectory, 'supabase/tests/rls-audit.sql')
const REQUIRED_CONFIRMATION = 'RESTORE-EAH-QA-ONLY'

function safeEnvironment(source = false) {
  const environment = { ...process.env }
  if (!source) {
    delete environment.EAH_QA_DATABASE_URL
    delete environment.EAH_QA_BACKUP_ROOT
    delete environment.EAH_QA_BACKUP_AGE_RECIPIENT
  }
  return { ...environment, PGCONNECT_TIMEOUT: '15' }
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: options.cwd ?? webDirectory,
    env: options.env ?? safeEnvironment(),
    encoding: 'utf8',
    maxBuffer: options.maxBuffer ?? 32 * 1024 * 1024,
    windowsHide: true,
  })

  if (result.error || result.status !== 0) {
    throw new Error(
      (options.label ?? 'Command') +
      ' failed; raw output is suppressed to protect database contents and credentials.',
    )
  }

  return String(result.stdout ?? '')
}

export function parseLocalStatusDatabaseUrl(output) {
  const line = String(output ?? '')
    .split(/\r?\n/)
    .find((entry) => /^DB_URL=/.test(entry.trim()))

  if (!line) throw new Error('Supabase local status did not return DB_URL.')
  let value = line.trim().slice('DB_URL='.length).trim()

  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1)
  }

  if (!value) throw new Error('Supabase local status returned an empty DB_URL.')
  return value
}

export function validateLocalRestoreDatabaseUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || rawUrl.trim() === '') {
    throw new Error('The disposable PostgreSQL URL is missing.')
  }

  let parsed
  try {
    parsed = new URL(rawUrl)
  } catch {
    throw new Error('The disposable PostgreSQL URL is malformed.')
  }

  let username
  try {
    username = decodeURIComponent(parsed.username)
  } catch {
    throw new Error('The disposable PostgreSQL username is malformed.')
  }

  if (
    !['postgres:', 'postgresql:'].includes(parsed.protocol) ||
    !['127.0.0.1', 'localhost'].includes(parsed.hostname) ||
    parsed.port !== '54322' ||
    parsed.pathname !== '/postgres' ||
    username !== 'postgres' ||
    !parsed.password ||
    parsed.search
  ) {
    throw new Error('Restore target must be the local runner PostgreSQL endpoint at 127.0.0.1:54322/postgres.')
  }

  return parsed
}

export function extractRlsPgtapTestFiles(workflowContent) {
  const line = String(workflowContent ?? '')
    .split(/\r?\n/)
    .find((entry) => entry.includes('run: supabase test db '))

  if (!line) throw new Error('The canonical Quality Gate pgTAP command is missing.')
  const start = line.indexOf('run: supabase test db ')
  const command = line.slice(start + 'run: '.length)
  const dbUrlPosition = command.indexOf('--db-url')
  const testCommand = dbUrlPosition < 0 ? command : command.slice(0, dbUrlPosition)
  const files = [...testCommand.matchAll(/supabase\/tests\/([A-Za-z0-9._-]+\.test\.sql)/g)]
    .map((match) => match[1])

  if (files.length !== 26 || new Set(files).size !== files.length) {
    throw new Error('Expected the exact 26-file selected read-only pgTAP test list.')
  }

  return files
}

function query(databaseUrl, sql, label) {
  const source = databaseUrl === process.env.EAH_QA_DATABASE_URL
  return run('psql', [
    '--no-psqlrc',
    '--quiet',
    '--tuples-only',
    '--no-align',
    '--set=ON_ERROR_STOP=1',
    '--dbname',
    databaseUrl,
    '--command',
    sql,
  ], {
    label,
    env: safeEnvironment(source),
  }).trim()
}

function snapshotSql() {
  return [
    'SELECT COALESCE(jsonb_agg(record ORDER BY record::text),',
    "  '[]'::jsonb)::text",
    'FROM (',
    '  SELECT jsonb_build_array(',
    "    'schema', n.nspname, pg_get_userbyid(n.nspowner),",
    "    COALESCE(n.nspacl::text, '')",
    '  ) AS record',
    '  FROM pg_namespace n',
    "  WHERE n.nspname IN ('public', 'private')",
    '',
    '  UNION ALL',
    '',
    '  SELECT jsonb_build_array(',
    "    'relation', n.nspname, c.relname, c.relkind::text,",
    '    pg_get_userbyid(c.relowner), c.relrowsecurity, c.relforcerowsecurity,',
    "    COALESCE(c.relacl::text, ''), COALESCE(c.reloptions::text, '')",
    '  )',
    '  FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace',
    "  WHERE n.nspname IN ('public', 'private')",
    "    AND c.relkind IN ('r', 'p', 'v', 'm', 'f', 'S')",
    '    AND NOT EXISTS (',
    '      SELECT 1 FROM pg_depend d',
    "      WHERE d.classid = 'pg_class'::regclass AND d.objid = c.oid",
    "        AND d.refclassid = 'pg_extension'::regclass AND d.deptype = 'e'",
    '    )',
    '',
    '  UNION ALL',
    '',
    '  SELECT jsonb_build_array(',
    "    'view', n.nspname, c.relname, pg_get_userbyid(c.relowner),",
    "    COALESCE(c.relacl::text, ''), md5(pg_get_viewdef(c.oid, true))",
    '  )',
    '  FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace',
    "  WHERE n.nspname IN ('public', 'private') AND c.relkind = 'v'",
    '    AND NOT EXISTS (',
    '      SELECT 1 FROM pg_depend d',
    "      WHERE d.classid = 'pg_class'::regclass AND d.objid = c.oid",
    "        AND d.refclassid = 'pg_extension'::regclass AND d.deptype = 'e'",
    '    )',
    '',
    '  UNION ALL',
    '',
    '  SELECT jsonb_build_array(',
    "    'column', n.nspname, c.relname, a.attnum, a.attname,",
    '    format_type(a.atttypid, a.atttypmod), a.attnotnull,',
    "    COALESCE(pg_get_expr(ad.adbin, ad.adrelid), ''), a.attidentity, a.attgenerated, COALESCE(a.attacl::text, '')",
    '  )',
    '  FROM pg_attribute a',
    '  JOIN pg_class c ON c.oid = a.attrelid',
    '  JOIN pg_namespace n ON n.oid = c.relnamespace',
    '  LEFT JOIN pg_attrdef ad ON ad.adrelid = c.oid AND ad.adnum = a.attnum',
    "  WHERE n.nspname IN ('public', 'private')",
    "    AND c.relkind IN ('r', 'p', 'v', 'm', 'f')",
    '    AND a.attnum > 0 AND NOT a.attisdropped',
    '',
    '  UNION ALL',
    '',
    '  SELECT jsonb_build_array(',
    "    'routine', n.nspname, p.proname, pg_get_function_identity_arguments(p.oid),",
    '    pg_get_function_result(p.oid), l.lanname, p.prokind, p.prosecdef,',
    '    p.provolatile, p.proparallel, p.proisstrict, COALESCE(p.proconfig::text, \'\'),',
    '    pg_get_userbyid(p.proowner), COALESCE(p.proacl::text, \'\'),',
    '    md5(pg_get_functiondef(p.oid))',
    '  )',
    '  FROM pg_proc p',
    '  JOIN pg_namespace n ON n.oid = p.pronamespace',
    '  JOIN pg_language l ON l.oid = p.prolang',
    "  WHERE n.nspname IN ('public', 'private') AND p.prokind IN ('f', 'p', 'w')",
    '    AND NOT EXISTS (',
    '      SELECT 1 FROM pg_depend d',
    "      WHERE d.classid = 'pg_proc'::regclass AND d.objid = p.oid",
    "        AND d.refclassid = 'pg_extension'::regclass AND d.deptype = 'e'",
    '    )',
    '',
    '  UNION ALL',
    '',
    '  SELECT jsonb_build_array(',
    "    'aggregate', n.nspname, p.proname, pg_get_function_identity_arguments(p.oid),",
    '    pg_get_function_result(p.oid), pg_get_userbyid(p.proowner), COALESCE(p.proacl::text, \'\')',
    '  )',
    '  FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace',
    "  WHERE n.nspname IN ('public', 'private') AND p.prokind = 'a'",
    '',
    '  UNION ALL',
    '',
    '  SELECT jsonb_build_array(',
    "    'policy', schemaname, tablename, policyname, permissive, roles::text,",
    "    cmd, COALESCE(qual, ''), COALESCE(with_check, '')",
    '  ) FROM pg_policies',
    "  WHERE schemaname IN ('public', 'private')",
    '',
    '  UNION ALL',
    '',
    '  SELECT jsonb_build_array(',
    "    'index', ni.nspname, t.relname, i.relname, pg_get_indexdef(i.oid),",
    '    pg_get_userbyid(i.relowner), COALESCE(i.relacl::text, \'\')',
    '  )',
    '  FROM pg_class i',
    '  JOIN pg_namespace ni ON ni.oid = i.relnamespace',
    '  JOIN pg_index ix ON ix.indexrelid = i.oid',
    '  JOIN pg_class t ON t.oid = ix.indrelid',
    "  WHERE ni.nspname IN ('public', 'private')",
    '',
    '  UNION ALL',
    '',
    '  SELECT jsonb_build_array(',
    "    'constraint', n.nspname, c.relname, con.conname, con.contype,",
    '    con.convalidated, con.condeferrable, con.condeferred, pg_get_constraintdef(con.oid, true)',
    '  )',
    '  FROM pg_constraint con',
    '  JOIN pg_class c ON c.oid = con.conrelid',
    '  JOIN pg_namespace n ON n.oid = c.relnamespace',
    "  WHERE n.nspname IN ('public', 'private')",
    '',
    '  UNION ALL',
    '',
    '  SELECT jsonb_build_array(',
    "    'trigger', n.nspname, c.relname, t.tgname, t.tgenabled,",
    '    pg_get_triggerdef(t.oid, true)',
    '  )',
    '  FROM pg_trigger t',
    '  JOIN pg_class c ON c.oid = t.tgrelid',
    '  JOIN pg_namespace n ON n.oid = c.relnamespace',
    "  WHERE n.nspname IN ('public', 'private') AND NOT t.tgisinternal",
    '',
    '  UNION ALL',
    '',
    '  SELECT jsonb_build_array(',
    "    'sequence', n.nspname, c.relname, pg_get_userbyid(c.relowner),",
    '    s.seqtypid::regtype::text, s.seqstart, s.seqincrement, s.seqmax,',
    '    s.seqmin, s.seqcache, s.seqcycle, COALESCE(c.relacl::text, \'\')',
    '  )',
    '  FROM pg_sequence s',
    '  JOIN pg_class c ON c.oid = s.seqrelid',
    '  JOIN pg_namespace n ON n.oid = c.relnamespace',
    "  WHERE n.nspname IN ('public', 'private')",
    '',
    '  UNION ALL',
    '',
    '  SELECT jsonb_build_array(',
    "    'default_acl', owner.rolname, COALESCE(n.nspname, '<global>'),",
    '    d.defaclobjtype, COALESCE(d.defaclacl::text, \'\')',
    '  )',
    '  FROM pg_default_acl d',
    '  JOIN pg_roles owner ON owner.oid = d.defaclrole',
    '  LEFT JOIN pg_namespace n ON n.oid = d.defaclnamespace',
    "  WHERE d.defaclnamespace = 0 OR n.nspname IN ('public', 'private')",
    ') AS catalog_records;',
  ].join('\n')
}

function getRowCounts(databaseUrl, tableList) {
  if (tableList.length === 0) return []

  const quoteIdentifier = (value) => '"' + value.replaceAll('"', '""') + '"'
  const quoteLiteral = (value) => "'" + value.replaceAll("'", "''") + "'"
  const selects = tableList.map((table) => {
    const relation = quoteIdentifier(table[0]) + '.' + quoteIdentifier(table[1])
    return [
      'SELECT json_build_array(' + quoteLiteral(table[0]) + ', ' +
      quoteLiteral(table[1]) + ', count(*)::text,',
      "  encode(extensions.digest(COALESCE(string_agg(row_hash, '' ORDER BY row_hash), ''), 'sha256'), 'hex'))::text",
      'FROM (',
      "  SELECT encode(extensions.digest(to_jsonb(source_row)::text, 'sha256'), 'hex') AS row_hash",
      '  FROM ' + relation + ' AS source_row',
      ') AS row_fingerprints',
    ].join('\n')
  })

  const raw = query(databaseUrl, selects.join('\nUNION ALL\n'), 'Aggregate row counts')
  return raw.split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line))
    .sort((a, b) => (a[0] + '.' + a[1]).localeCompare(b[0] + '.' + b[1]))
}

function inspectDatabase(databaseUrl) {
  const versionNumber = Number.parseInt(
    query(databaseUrl, 'SHOW server_version_num;', 'PostgreSQL version check'),
    10,
  )
  if (!Number.isInteger(versionNumber) || Math.floor(versionNumber / 10000) !== EAH_QA_POSTGRES_MAJOR_VERSION) {
    throw new Error('The source and restore target must both be PostgreSQL 17.')
  }

  const rawTables = query(
    databaseUrl,
    [
      'SELECT json_build_array(n.nspname, c.relname)::text',
      'FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace',
      "WHERE n.nspname IN ('public', 'private') AND c.relkind IN ('r', 'p', 'm')",
      '  AND NOT EXISTS (',
      "    SELECT 1 FROM pg_depend d WHERE d.classid = 'pg_class'::regclass AND d.objid = c.oid",
      "      AND d.refclassid = 'pg_extension'::regclass AND d.deptype = 'e'",
      '  )',
      'ORDER BY n.nspname, c.relname;',
    ].join('\n'),
    'Application table inventory',
  )
  const tables = rawTables.split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line))
  const counts = getRowCounts(databaseUrl, tables)
  const catalog = query(databaseUrl, snapshotSql(), 'Application catalog signature')

  return {
    major: Math.floor(versionNumber / 10000),
    tableCount: tables.length,
    rowCountHash: createHash('sha256').update(JSON.stringify(counts)).digest('hex'),
    totalRows: counts.reduce((sum, item) => sum + BigInt(item[2]), 0n).toString(),
    catalogHash: createHash('sha256').update(catalog).digest('hex'),
    catalogLength: catalog.length,
  }
}

function assertSameSnapshot(source, restored, stage) {
  if (
    source.major !== restored.major ||
    source.tableCount !== restored.tableCount ||
    source.totalRows !== restored.totalRows ||
    source.rowCountHash !== restored.rowCountHash ||
    source.catalogHash !== restored.catalogHash
  ) {
    throw new Error('The disposable restore did not match the QA source at stage: ' + stage + '.')
  }
}

function verifyBackupIntegrity(backup) {
  const manifest = backup.manifest
  const expectedFiles = new Set(['roles.sql', 'schema.sql', 'data.sql'])

  if (
    manifest.project_ref !== EAH_QA_PROJECT_REF ||
    manifest.postgres_major_version !== EAH_QA_POSTGRES_MAJOR_VERSION ||
    !Array.isArray(manifest.files) ||
    manifest.files.length !== expectedFiles.size ||
    new Set(manifest.files.map((file) => file.name)).size !== expectedFiles.size ||
    manifest.files.some((file) => !expectedFiles.has(file.name))
  ) {
    throw new Error('The QA dump manifest does not match the dedicated project, PostgreSQL version and expected file set.')
  }

  for (const file of manifest.files) {
    const bytes = readFileSync(resolve(backup.backupDirectory, file.name))
    const digest = createHash('sha256').update(bytes).digest('hex')
    if (bytes.byteLength !== file.bytes || digest !== file.sha256) {
      throw new Error('A temporary QA dump file failed its byte-count or SHA-256 check.')
    }
  }
}

function restoreBackup(databaseUrl, backup) {
  const result = spawnSync('psql', [
    '--no-psqlrc',
    '--single-transaction',
    '--set=ON_ERROR_STOP=1',
    '--file', resolve(backup.backupDirectory, 'roles.sql'),
    '--file', resolve(backup.backupDirectory, 'schema.sql'),
    '--command', 'SET session_replication_role = replica',
    '--file', resolve(backup.backupDirectory, 'data.sql'),
    '--dbname', databaseUrl,
  ], {
    cwd: webDirectory,
    env: safeEnvironment(false),
    encoding: 'utf8',
    maxBuffer: 8 * 1024 * 1024,
    windowsHide: true,
  })

  if (result.error || result.status !== 0) {
    throw new Error('Restoring the QA export into the disposable PostgreSQL 17 target failed; raw SQL diagnostics are suppressed.')
  }
}

function verifyReadOnlyInventory() {
  run(process.execPath, ['scripts/verify-rls-tests-read-only.mjs'], {
    label: 'Read-only SQL mutation scanner',
  })
  run(process.execPath, ['scripts/verify-rls-test-coverage.mjs'], {
    label: 'RLS test coverage guard',
  })

  const workflow = readFileSync(workflowPath, 'utf8')
  const files = extractRlsPgtapTestFiles(workflow)
  for (const file of files) readFileSync(resolve(webDirectory, 'supabase/tests', file), 'utf8')
  return files
}

function runPgtap(databaseUrl, files) {
  const parsed = validateLocalRestoreDatabaseUrl(databaseUrl)
  const environment = safeEnvironment(false)
  environment.PGHOST = parsed.hostname
  environment.PGPORT = parsed.port
  environment.PGDATABASE = decodeURIComponent(parsed.pathname.slice(1))
  environment.PGUSER = decodeURIComponent(parsed.username)
  environment.PGPASSWORD = decodeURIComponent(parsed.password)
  environment.PGSSLMODE = 'disable'

  const results = []
  for (const file of files) {
    const result = spawnSync('psql', [
      '--no-psqlrc',
      '--quiet',
      '--tuples-only',
      '--no-align',
      '--set=ON_ERROR_STOP=1',
      '--dbname', databaseUrl,
      '--file', resolve(webDirectory, 'supabase/tests', file),
    ], {
      cwd: webDirectory,
      env: environment,
      encoding: 'utf8',
      maxBuffer: 4 * 1024 * 1024,
      windowsHide: true,
    })

    const output = String(result.stdout ?? '') + '\n' + String(result.stderr ?? '')
    const failures = [...output.matchAll(/^\s*not ok\s+\d+/gim)].length
    const plan = [...output.matchAll(/^\s*1\.\.\d+\s*$/gm)].length

    if (result.error || result.status !== 0 || failures > 0 || plan === 0) {
      results.push({ file, passed: false, failures })
    } else {
      results.push({ file, passed: true, failures: 0 })
    }
  }

  return {
    files: results.length,
    failedFiles: results.filter((result) => !result.passed).length,
    failedAssertions: results.reduce((sum, result) => sum + result.failures, 0),
    passed: results.every((result) => result.passed),
  }
}

export function summarizeRlsAuditCsv(output) {
  const source = String(output ?? '').trim()
  if (!source) return { rowCount: 0, byCheck: {} }

  const rows = []
  let row = []
  let field = ''
  let quoted = false

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index]

    if (quoted) {
      if (character === '"' && source[index + 1] === '"') {
        field += '"'
        index += 1
      } else if (character === '"') {
        quoted = false
      } else {
        field += character
      }
      continue
    }

    if (character === '"' && field.length === 0) {
      quoted = true
    } else if (character === ',') {
      row.push(field)
      field = ''
    } else if (character === '\n') {
      row.push(field)
      if (row.some((value) => value.length > 0)) rows.push(row)
      row = []
      field = ''
    } else if (character !== '\r') {
      field += character
    }
  }

  if (quoted) throw new Error('The read-only RLS audit returned malformed CSV.')
  if (field.length > 0 || row.length > 0) {
    row.push(field)
    if (row.some((value) => value.length > 0)) rows.push(row)
  }

  const byCheck = {}
  for (const values of rows) {
    if (
      values.length !== 3 ||
      !/^\d+_[a-z0-9_]+$/.test(values[0]) ||
      values[2].trim() === ''
    ) {
      throw new Error('The read-only RLS audit returned an unexpected result shape.')
    }

    byCheck[values[0]] = (byCheck[values[0]] ?? 0) + 1
  }

  return { rowCount: rows.length, byCheck }
}

function writeSummary(source, pgtap, rlsAudit) {
  const summaryPath = process.env.GITHUB_STEP_SUMMARY
  if (!summaryPath) return

  const lines = [
    '## EAH isolated QA restore drill',
    '',
    '- Restore was performed only into a temporary local PostgreSQL 17 instance on the GitHub Actions runner.',
    '- The source project was the dedicated QA project ' + EAH_QA_PROJECT_REF + '.',
    '- Source checks read schema/catalog signatures and per-table row-content SHA-256 inputs inside PostgreSQL; only row counts and hashes leave the database, never row payloads.',
    '- Application table count: ' + source.tableCount + '.',
    '- Aggregate application row count: ' + source.totalRows + '.',
    '- Per-table row-content fingerprints: matched (SHA-256 ' + source.rowCountHash + ').',
    '- Catalog SHA-256: ' + source.catalogHash + '.',
    '- Row-count and row-content fingerprint SHA-256: ' + source.rowCountHash + '.',
    '- Selected read-only pgTAP files: ' + pgtap.files + '.',
    '- Failed pgTAP files: ' + pgtap.failedFiles + '; failed assertions: ' + pgtap.failedAssertions + '.',
    '- Read-only RLS catalog diagnostic rows: ' + rlsAudit.rowCount + '.',
    '- RLS diagnostic counts by check: ' + (Object.entries(rlsAudit.byCheck).map(([check, count]) => check + '=' + count).join(', ') || 'no rows returned') + '.',
    '- The RLS catalog audit is informational only; its output is summarized without table, column or function identifiers and is not treated as a pass/fail security gate.',
    '- The selected 26-file pgTAP suite remains the blocking database test gate; an empty diagnostic result does not establish that the database is secure.',
    '- The QA source was not restored over or modified. No test accounts, activities, fixtures, or Storage objects were created.',
    '- The plaintext dump and temporary database are removed at job cleanup; no dump artifact is uploaded.',
    '- This verifies restore fidelity only. It does not establish canonical migration provenance or make the QA baseline manifest VERIFIED.',
  ]

  appendFileSync(summaryPath, lines.join('\n') + '\n', { encoding: 'utf8' })
}

async function main() {
  if (
    process.env.GITHUB_EVENT_NAME !== 'workflow_dispatch' ||
    process.env.GITHUB_REF !== 'refs/heads/main' ||
    process.env.EAH_QA_RESTORE_CONFIRMATION !== REQUIRED_CONFIRMATION
  ) {
    throw new Error('Refusing restore drill: manual main-branch confirmation is required.')
  }

  const sourceUrl = process.env.EAH_QA_DATABASE_URL
  const workdir = process.env.EAH_QA_RESTORE_WORKDIR
  if (!sourceUrl || !workdir) throw new Error('The guarded QA source URL or disposable workdir is missing.')

  const status = run('supabase', [
    '--workdir', resolve(workdir),
    'status', '--output', 'env',
  ], { label: 'Disposable PostgreSQL status' })
  const targetUrl = parseLocalStatusDatabaseUrl(status)
  validateLocalRestoreDatabaseUrl(targetUrl)
  query(targetUrl, 'CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;', 'Disposable target pgcrypto setup')

  const targetBefore = inspectDatabase(targetUrl)
  if (targetBefore.tableCount !== 0 || targetBefore.totalRows !== '0') {
    throw new Error('Refusing restore: the disposable PostgreSQL target is not empty.')
  }

  const sourceBefore = inspectDatabase(sourceUrl)
  const backupRoot = resolve(process.env.RUNNER_TEMP || tmpdir(), 'eah-qa-restore-drill-backups')

  try {
    const backup = await createQaBackup({
      databaseUrl: sourceUrl,
      backupRootDirectory: backupRoot,
    })
    verifyBackupIntegrity(backup)

    const sourceAfter = inspectDatabase(sourceUrl)
    assertSameSnapshot(sourceBefore, sourceAfter, 'after export')

    restoreBackup(targetUrl, backup)
    const restored = inspectDatabase(targetUrl)
    assertSameSnapshot(sourceAfter, restored, 'after restore')

    const testFiles = verifyReadOnlyInventory()
    query(
      targetUrl,
      'CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;',
      'Disposable target pgTAP setup',
    )

    const pgtap = runPgtap(targetUrl, testFiles)
    const rlsAuditOutput = run('psql', [
      '--no-psqlrc',
      '--quiet',
      '--tuples-only',
      '--csv',
      '--set=ON_ERROR_STOP=1',
      '--dbname', targetUrl,
      '--file', auditPath,
    ], { label: 'Standalone read-only RLS catalog audit', maxBuffer: 16 * 1024 * 1024 })
    const rlsAudit = summarizeRlsAuditCsv(rlsAuditOutput)

    const afterTests = inspectDatabase(targetUrl)
    assertSameSnapshot(sourceAfter, afterTests, 'after read-only test suite')
    writeSummary(sourceAfter, pgtap, rlsAudit)

    process.stdout.write('QA restore comparison completed. Selected pgTAP result: ' + (pgtap.passed ? 'PASS' : 'FAIL') + '.\n')
    if (!pgtap.passed) throw new Error('Restore matched, but selected read-only pgTAP assertions failed.')
  } finally {
    rmSync(backupRoot, { recursive: true, force: true })
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    process.stderr.write(
      '[qa:restore-drill] Stopped safely: ' +
      (error instanceof Error ? error.message : 'Unknown error') +
      '\n',
    )
    process.exitCode = 1
  })
}
