import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { chmodSync, lstatSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const webDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '..')
export const EAH_QA_DEFAULT_BACKUP_ROOT = resolve(webDirectory, '.eah-qa-backups')

export const EAH_QA_PROJECT_REF = 'qtuiklyvlboazwcgyvoz'
export const EAH_QA_POSTGRES_MAJOR_VERSION = 17

function parseDatabaseUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || rawUrl.trim() === '') {
    throw new Error('EAH_QA_DATABASE_URL is required.')
  }

  let databaseUrl
  try {
    databaseUrl = new URL(rawUrl)
  } catch {
    throw new Error('EAH_QA_DATABASE_URL is not a valid PostgreSQL connection URL.')
  }

  if (!['postgres:', 'postgresql:'].includes(databaseUrl.protocol)) {
    throw new Error('EAH_QA_DATABASE_URL must use the postgres or postgresql protocol.')
  }
  if (databaseUrl.port !== '5432' || databaseUrl.pathname !== '/postgres') {
    throw new Error(
      'The QA backup requires the PostgreSQL Session Pooler or direct endpoint on port 5432.',
    )
  }
  if (!['require', 'verify-full'].includes(databaseUrl.searchParams.get('sslmode'))) {
    throw new Error('EAH_QA_DATABASE_URL must require TLS with sslmode=require or verify-full.')
  }
  if (!databaseUrl.password) {
    throw new Error('EAH_QA_DATABASE_URL must include the QA database password.')
  }

  let username
  try {
    username = decodeURIComponent(databaseUrl.username)
  } catch {
    throw new Error('EAH_QA_DATABASE_URL contains a malformed database username.')
  }

  const hostname = databaseUrl.hostname.toLowerCase()
  const isDirectQa = hostname === `db.${EAH_QA_PROJECT_REF}.supabase.co` && username === 'postgres'
  const isSessionPoolerQa =
    /^aws-\d+-eu-central-1\.pooler\.supabase\.com$/.test(hostname) &&
    username === `postgres.${EAH_QA_PROJECT_REF}`

  if (!isDirectQa && !isSessionPoolerQa) {
    throw new Error('Refusing backup: connection URL must identify the dedicated EAH QA project.')
  }

  return databaseUrl
}

export function getQaProjectRefFromDatabaseUrl(rawUrl) {
  parseDatabaseUrl(rawUrl)
  return EAH_QA_PROJECT_REF
}

function redactDiagnostic(raw, databaseUrl) {
  let safe = String(raw || 'Command failed without diagnostic output.')
  safe = safe.replaceAll(databaseUrl.href, '[REDACTED QA DATABASE URL]')
  safe = safe.replaceAll(databaseUrl.password, '[REDACTED]')
  try {
    safe = safe.replaceAll(decodeURIComponent(databaseUrl.password), '[REDACTED]')
  } catch {
    // The encoded password was already redacted above.
  }
  return safe.slice(-1800)
}

function readServerVersion(databaseUrl) {
  const result = spawnSync(
    'psql',
    [
      '--no-psqlrc',
      '--tuples-only',
      '--no-align',
      '--dbname',
      databaseUrl.href,
      '--command',
      'SHOW server_version_num;',
    ],
    {
      cwd: webDirectory,
      encoding: 'utf8',
      maxBuffer: 1024 * 1024,
      env: { ...process.env, PGCONNECT_TIMEOUT: '15' },
    },
  )

  if (result.error) {
    throw new Error(
      'Could not start PostgreSQL client. Install postgresql-client and verify psql is available.',
    )
  }
  if (result.status !== 0) {
    throw new Error(
      'Could not verify the QA PostgreSQL version: ' +
        redactDiagnostic(result.stderr || result.stdout, databaseUrl),
    )
  }

  const versionNumber = Number.parseInt(String(result.stdout || '').trim(), 10)
  if (!Number.isInteger(versionNumber) || versionNumber < 10000) {
    throw new Error('The QA PostgreSQL server returned an invalid version number.')
  }
  return versionNumber
}

function runDump(databaseUrl, args, outputPath) {
  const result = spawnSync(
    'supabase',
    ['db', 'dump', '--db-url', databaseUrl.href, ...args, '-f', outputPath],
    {
      cwd: webDirectory,
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
    },
  )

  if (result.error) {
    throw new Error(
      'Could not start Supabase CLI. Install the pinned CLI and verify supabase --version.',
    )
  }
  if (result.status !== 0) {
    throw new Error(
      'Supabase QA database dump failed: ' +
        redactDiagnostic(result.stderr || result.stdout, databaseUrl),
    )
  }

  chmodSync(outputPath, 0o600)
}

function ensurePrivateDirectory(directoryPath) {
  mkdirSync(directoryPath, { recursive: true, mode: 0o700 })
  const stat = lstatSync(directoryPath)
  if (!stat.isDirectory() || stat.isSymbolicLink()) {
    throw new Error('The QA backup path must be a real directory; symbolic links are not allowed.')
  }
  chmodSync(directoryPath, 0o700)
  const privateStat = lstatSync(directoryPath)
  if (!privateStat.isDirectory() || (privateStat.mode & 0o077) !== 0) {
    throw new Error('The QA backup directory must have private permissions (0700).')
  }
}

function describeFile(filePath, name) {
  const stat = lstatSync(filePath)
  if (!stat.isFile() || stat.isSymbolicLink() || stat.size < 1 || (stat.mode & 0o077) !== 0) {
    throw new Error(
      'QA backup output is missing, empty, not a regular file or not private: ' + name,
    )
  }

  const bytes = readFileSync(filePath)
  return {
    name,
    bytes: bytes.byteLength,
    sha256: createHash('sha256').update(bytes).digest('hex'),
  }
}

export async function createQaBackup({
  databaseUrl,
  backupRootDirectory = EAH_QA_DEFAULT_BACKUP_ROOT,
  now = new Date(),
  getServerVersion = readServerVersion,
  dump = runDump,
  includeRoles = true,
  includeData = true,
} = {}) {
  if (typeof includeRoles !== 'boolean' || typeof includeData !== 'boolean') {
    throw new Error('includeRoles and includeData must be explicit booleans.')
  }
  const parsedUrl = parseDatabaseUrl(databaseUrl)
  const projectRef = getQaProjectRefFromDatabaseUrl(parsedUrl.href)
  const versionNumber = getServerVersion(parsedUrl)
  const majorVersion = Math.floor(versionNumber / 10000)

  if (majorVersion !== EAH_QA_POSTGRES_MAJOR_VERSION) {
    throw new Error(
      `Refusing QA backup: expected PostgreSQL ${EAH_QA_POSTGRES_MAJOR_VERSION}, received major version ${majorVersion}.`,
    )
  }

  const backupRoot = resolve(backupRootDirectory)
  ensurePrivateDirectory(backupRoot)

  const timestamp = now.toISOString().replace(/[:.]/g, '-')
  const backupDirectory = resolve(backupRoot, timestamp)
  mkdirSync(backupDirectory, { mode: 0o700 })
  ensurePrivateDirectory(backupDirectory)

  try {
    const rolesPath = resolve(backupDirectory, 'roles.sql')
    const schemaPath = resolve(backupDirectory, 'schema.sql')
    const dataPath = resolve(backupDirectory, 'data.sql')

    if (includeRoles) dump(parsedUrl, ['--role-only'], rolesPath)
    dump(parsedUrl, [], schemaPath)
    if (includeData) {
      dump(
        parsedUrl,
        [
          '--use-copy',
          '--data-only',
          '-x',
          'storage.buckets_vectors',
          '-x',
          'storage.vector_indexes',
          '-x',
          'storage.buckets_analytics',
        ],
        dataPath,
      )
    }

    const files = [
      ...(includeRoles ? [describeFile(rolesPath, 'roles.sql')] : []),
      describeFile(schemaPath, 'schema.sql'),
      ...(includeData ? [describeFile(dataPath, 'data.sql')] : []),
    ]

    const manifest = {
      schema_version: 1,
      project_ref: projectRef,
      postgres_version_num: versionNumber,
      postgres_major_version: majorVersion,
      created_at: now.toISOString(),
      scope: includeData
        ? 'user-managed database roles, schemas, schema objects and data'
        : 'user-managed schema and schema objects only; no application row data',
      roles_included: includeRoles,
      data_included: includeData,
      auth_schema_included: false,
      storage_schema_included: false,
      storage_object_bytes_included: false,
      restore_drill: 'NOT_VERIFIED',
      files,
      notes: [
        'Generated with the pinned Supabase CLI database dump command.',
        'Supabase-managed schemas and extension-owned schemas are excluded by the CLI.',
        'Auth and Storage schema contents, Storage object bytes, Edge Functions, project settings and Vault secrets are not included.',
        'This export is not a verified restore and does not authorize schema changes.',
      ],
    }

    const manifestPath = resolve(backupDirectory, 'manifest.json')
    writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', {
      encoding: 'utf8',
      mode: 0o600,
      flag: 'wx',
    })
    chmodSync(manifestPath, 0o600)

    return { projectRef, backupDirectory, manifestPath, files, manifest }
  } catch (error) {
    rmSync(backupDirectory, { recursive: true, force: true })
    throw error
  }
}

async function main() {
  const result = await createQaBackup({
    databaseUrl: process.env.EAH_QA_DATABASE_URL,
    backupRootDirectory: process.env.EAH_QA_BACKUP_ROOT,
  })

  process.stdout.write('EAH isolated QA database export created.\n')
  process.stdout.write('Project ref: ' + result.projectRef + '\n')
  process.stdout.write('PostgreSQL major version: ' + result.manifest.postgres_major_version + '\n')
  process.stdout.write('Private backup directory: ' + result.backupDirectory + '\n')
  for (const file of result.files) {
    process.stdout.write(`  ${file.name}: ${file.bytes} bytes; SHA-256 ${file.sha256}\n`)
  }
  process.stdout.write(
    'Encryption and artifact upload are handled by the manual QA backup workflow.\n',
  )
  process.stdout.write(
    'Restore drill: NOT VERIFIED. Auth/Storage and Storage object bytes are excluded.\n',
  )
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    process.stderr.write(
      '[qa:backup:isolated] Stopped safely: ' +
        (error instanceof Error ? error.message : 'Unknown error') +
        '\n',
    )
    process.exitCode = 1
  })
}
