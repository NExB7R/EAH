import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { chmodSync, existsSync, lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const { loadEnvConfig } = require('@next/env')
import { EAH_PRODUCTION_PROJECT_REF } from './qa-fixture-policy.mjs'

const webDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const BACKUP_FILES = Object.freeze(['roles.sql', 'schema.sql', 'data.sql'])

export function getProjectRefFromDatabaseUrl(rawUrl) {
  let databaseUrl
  try {
    databaseUrl = new URL(rawUrl)
  } catch {
    throw new Error('SUPABASE_DB_URL is not a valid PostgreSQL connection URL.')
  }
  if (!['postgres:', 'postgresql:'].includes(databaseUrl.protocol)) {
    throw new Error('SUPABASE_DB_URL must use the postgres or postgresql protocol.')
  }

  const directHost = databaseUrl.hostname.match(/^db\.([a-z0-9]{20})\.supabase\.(?:co|net)$/i)
  const poolerUser = decodeURIComponent(databaseUrl.username).match(/(?:^|\.)([a-z0-9]{20})$/i)
  const projectRef = directHost?.[1] ?? poolerUser?.[1]
  if (!projectRef) {
    throw new Error('Could not identify a Supabase project ref from the direct host or pooler username.')
  }
  return projectRef.toLowerCase()
}

function runDump(databaseUrl, args, outputPath) {
  const result = spawnSync('supabase', ['db', 'dump', '--db-url', databaseUrl, ...args, '-f', outputPath], {
    cwd: webDirectory,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  })
  if (result.error) {
    throw new Error('Could not start Supabase CLI. Install it and verify "supabase --version".')
  }
  if (result.status !== 0) {
    const raw = String(result.stderr || result.stdout || 'Supabase CLI failed without diagnostic output.')
    const safe = raw.replaceAll(databaseUrl, '[REDACTED]').slice(-1800)
    throw new Error('Supabase database dump failed: ' + safe)
  }
  // Supabase CLI may create files using the caller's umask. Enforce private
  // permissions before reading or hashing any database export.
  chmodSync(outputPath, 0o600)
}

function describeFile(filePath, name) {
  const stat = lstatSync(filePath)
  if (!stat.isFile() || stat.size < 1 || (stat.mode & 0o077) !== 0) {
    throw new Error('Backup output is missing, empty, not a regular file or not private: ' + name)
  }
  const bytes = readFileSync(filePath)
  return {
    name,
    bytes: bytes.byteLength,
    sha256: createHash('sha256').update(bytes).digest('hex'),
  }
}

export async function createPrelaunchBackup({
  databaseUrl,
  outputDirectory = resolve(webDirectory, '.eah-prelaunch-backups', new Date().toISOString().replace(/[:.]/g, '-')),
  now = new Date(),
} = {}) {
  if (!databaseUrl) throw new Error('Set SUPABASE_DB_URL in your local environment; never paste it into chat or Git.')
  const projectRef = getProjectRefFromDatabaseUrl(databaseUrl)
  if (projectRef !== EAH_PRODUCTION_PROJECT_REF) {
    throw new Error('This backup command is intentionally scoped to the connected EAH pre-launch project.')
  }

  const backupDirectory = resolve(outputDirectory)
  const backupParent = dirname(backupDirectory)
  mkdirSync(backupParent, { recursive: true, mode: 0o700 })
  const parentStat = lstatSync(backupParent)
  if (!parentStat.isDirectory()) {
    throw new Error('The backup output parent must be a real directory; symbolic links are not allowed.')
  }
  if ((parentStat.mode & 0o077) !== 0) chmodSync(backupParent, 0o700)
  const privateParentStat = lstatSync(backupParent)
  if (!privateParentStat.isDirectory() || (privateParentStat.mode & 0o077) !== 0) {
    throw new Error('The backup output parent must have private permissions (0700).')
  }

  // Never reuse an old directory: an existing file or symlink must not be
  // overwritten by pg_dump.
  mkdirSync(backupDirectory, { mode: 0o700 })
  chmodSync(backupDirectory, 0o700)
  const directoryStat = lstatSync(backupDirectory)
  if (!directoryStat.isDirectory() || (directoryStat.mode & 0o077) !== 0) {
    throw new Error('The backup output directory must be a private local directory (0700).')
  }

  const rolesPath = resolve(backupDirectory, 'roles.sql')
  const schemaPath = resolve(backupDirectory, 'schema.sql')
  const dataPath = resolve(backupDirectory, 'data.sql')
  const outputPaths = [rolesPath, schemaPath, dataPath]
  if (outputPaths.some((path) => existsSync(path))) {
    throw new Error('Refusing to overwrite an existing backup file; use a new timestamped backup directory.')
  }

  runDump(databaseUrl, ['--role-only'], rolesPath)
  runDump(databaseUrl, [], schemaPath)
  runDump(databaseUrl, ['--use-copy', '--data-only', '-x', 'storage.buckets_vectors', '-x', 'storage.vector_indexes'], dataPath)
  for (const path of outputPaths) chmodSync(path, 0o600)

  const files = [
    describeFile(rolesPath, 'roles.sql'),
    describeFile(schemaPath, 'schema.sql'),
    describeFile(dataPath, 'data.sql'),
  ]

  const manifest = {
    schema_version: 1,
    project_ref: projectRef,
    created_at: now.toISOString(),
    scope: 'application-schema-and-public-data',
    auth_and_storage_included: false,
    files,
    notes: [
      'Generated by web/scripts/backup-prelaunch.mjs using supabase db dump.',
      'Supabase-managed Auth and Storage schemas/objects are not included.',
      'This is a pre-change application-data safety copy, not a verified point-in-time restore.',
    ],
  }
  const manifestPath = resolve(backupDirectory, 'manifest.json')
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', { encoding: 'utf8', mode: 0o600, flag: 'wx' })
  chmodSync(manifestPath, 0o600)

  return { projectRef, backupDirectory, manifestPath, files }
}

async function main() {
  loadEnvConfig(webDirectory)
  const result = await createPrelaunchBackup({ databaseUrl: process.env.SUPABASE_DB_URL })
  console.log('EAH pre-launch application-data backup created.')
  console.log('Project ref: ' + result.projectRef)
  console.log('Backup directory: ' + result.backupDirectory)
  console.log('Manifest: ' + result.manifestPath)
  for (const file of result.files) {
    console.log('  ' + file.name + ': ' + file.bytes + ' bytes; SHA-256 ' + file.sha256)
  }
  console.log('Important: Auth users and Storage objects are excluded by the Supabase CLI dump.')
  console.log('This manifest is a private backup record for the primary EAH project only; it is not a QA backup and never authorizes EAH as a fixture, E2E, migration or cleanup target.')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error('[qa:backup:prelaunch] Stopped safely:', error instanceof Error ? error.message : 'Unknown error')
    process.exitCode = 1
  })
}
