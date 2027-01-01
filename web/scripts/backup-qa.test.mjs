import test from 'node:test'
import assert from 'node:assert/strict'
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import {
  createQaBackup,
  EAH_QA_POSTGRES_MAJOR_VERSION,
  EAH_QA_PROJECT_REF,
  getQaProjectRefFromDatabaseUrl,
} from './backup-qa.mjs'

const directUrl = `postgresql://postgres:qa-password@db.${EAH_QA_PROJECT_REF}.supabase.co:5432/postgres?sslmode=require`
const poolerUrl = `postgresql://postgres.${EAH_QA_PROJECT_REF}:qa-password@aws-0-eu-central-1.pooler.supabase.com:5432/postgres?sslmode=require`

test('accepts only the isolated QA direct endpoint and Session Pooler', () => {
  assert.equal(getQaProjectRefFromDatabaseUrl(directUrl), EAH_QA_PROJECT_REF)
  assert.equal(getQaProjectRefFromDatabaseUrl(poolerUrl), EAH_QA_PROJECT_REF)

  assert.throws(
    () =>
      getQaProjectRefFromDatabaseUrl(
        'postgresql://postgres:secret@db.npmpiivmdksdirrumbmt.supabase.co:5432/postgres?sslmode=require',
      ),
    /dedicated EAH QA project/,
  )
  assert.throws(
    () =>
      getQaProjectRefFromDatabaseUrl(
        poolerUrl.replace('postgres.' + EAH_QA_PROJECT_REF, 'postgres.wrongproject0000000000'),
      ),
    /dedicated EAH QA project/,
  )
  assert.throws(
    () => getQaProjectRefFromDatabaseUrl(poolerUrl.replace(':5432/', ':6543/')),
    /port 5432/,
  )
  assert.throws(
    () => getQaProjectRefFromDatabaseUrl(directUrl.replace('?sslmode=require', '')),
    /require TLS/,
  )
  assert.throws(
    () => getQaProjectRefFromDatabaseUrl(directUrl.replace('postgresql://', 'https://')),
    /postgres or postgresql/,
  )
})

test('creates a checksummed private QA export without embedding credentials', async () => {
  const root = mkdtempSync(join(tmpdir(), 'eah-qa-backup-test-'))
  const backupRootDirectory = join(root, 'private-backups')
  const now = new Date('2026-12-23T12:34:56.000Z')
  const calls = []

  try {
    const result = await createQaBackup({
      databaseUrl: poolerUrl,
      backupRootDirectory,
      now,
      getServerVersion: () => 170012,
      dump: (url, args, outputPath) => {
        calls.push({ host: url.hostname, args })
        writeFileSync(outputPath, '-- private test dump\n', { mode: 0o600, flag: 'wx' })
      },
    })

    assert.equal(result.projectRef, EAH_QA_PROJECT_REF)
    assert.deepEqual(calls, [
      { host: 'aws-0-eu-central-1.pooler.supabase.com', args: ['--role-only'] },
      { host: 'aws-0-eu-central-1.pooler.supabase.com', args: [] },
      {
        host: 'aws-0-eu-central-1.pooler.supabase.com',
        args: [
          '--use-copy',
          '--data-only',
          '-x',
          'storage.buckets_vectors',
          '-x',
          'storage.vector_indexes',
          '-x',
          'storage.buckets_analytics',
        ],
      },
    ])
    assert.equal(statSync(backupRootDirectory).mode & 0o777, 0o700)
    assert.equal(statSync(result.backupDirectory).mode & 0o777, 0o700)
    assert.deepEqual(
      result.files.map((file) => file.name),
      ['roles.sql', 'schema.sql', 'data.sql'],
    )

    for (const file of result.files) {
      assert.ok(file.bytes > 0)
      assert.match(file.sha256, /^[a-f0-9]{64}$/)
      assert.equal(statSync(join(result.backupDirectory, file.name)).mode & 0o777, 0o600)
    }

    const manifestText = readFileSync(result.manifestPath, 'utf8')
    const manifest = JSON.parse(manifestText)
    assert.equal(statSync(result.manifestPath).mode & 0o777, 0o600)
    assert.equal(manifest.project_ref, EAH_QA_PROJECT_REF)
    assert.equal(manifest.postgres_major_version, EAH_QA_POSTGRES_MAJOR_VERSION)
    assert.equal(manifest.auth_schema_included, false)
    assert.equal(manifest.storage_schema_included, false)
    assert.equal(manifest.storage_object_bytes_included, false)
    assert.equal(manifest.restore_drill, 'NOT_VERIFIED')
    assert.equal(manifestText.includes('qa-password'), false)

    await assert.rejects(
      createQaBackup({
        databaseUrl: poolerUrl,
        backupRootDirectory,
        now,
        getServerVersion: () => 170012,
        dump: () => assert.fail('A duplicate backup directory must not be overwritten.'),
      }),
      /EEXIST/,
    )
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('can create a schema-only QA export without roles or application row data', async () => {
  const root = mkdtempSync(join(tmpdir(), 'eah-qa-schema-only-'))
  const calls = []

  try {
    const result = await createQaBackup({
      databaseUrl: poolerUrl,
      backupRootDirectory: join(root, 'private-backups'),
      now: new Date('2026-12-30T00:00:00.000Z'),
      getServerVersion: () => 170012,
      includeRoles: false,
      includeData: false,
      dump: (url, args, outputPath) => {
        calls.push({ host: url.hostname, args })
        writeFileSync(outputPath, '-- schema-only QA export\\n', { mode: 0o600, flag: 'wx' })
      },
    })

    assert.deepEqual(calls, [{ host: 'aws-0-eu-central-1.pooler.supabase.com', args: [] }])
    assert.deepEqual(
      result.files.map((file) => file.name),
      ['schema.sql'],
    )
    assert.equal(result.manifest.roles_included, false)
    assert.equal(result.manifest.data_included, false)
    assert.equal(result.manifest.auth_schema_included, false)
    assert.equal(result.manifest.storage_schema_included, false)
    assert.equal(result.manifest.storage_object_bytes_included, false)
    assert.match(result.manifest.scope, /no application row data/)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('refuses a PostgreSQL major-version mismatch before creating a backup', async () => {
  const root = mkdtempSync(join(tmpdir(), 'eah-qa-backup-version-'))
  const backupRootDirectory = join(root, 'private-backups')
  let dumpCalled = false

  try {
    await assert.rejects(
      createQaBackup({
        databaseUrl: directUrl,
        backupRootDirectory,
        getServerVersion: () => 160000,
        dump: () => {
          dumpCalled = true
        },
      }),
      /expected PostgreSQL 17, received major version 16/,
    )
    assert.equal(dumpCalled, false)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('rejects a symbolic-link backup directory', async () => {
  const root = mkdtempSync(join(tmpdir(), 'eah-qa-backup-link-'))
  const target = join(root, 'target')
  const linked = join(root, 'linked')
  mkdirSync(target, { mode: 0o700 })
  symlinkSync(target, linked, 'dir')

  try {
    await assert.rejects(
      createQaBackup({
        databaseUrl: directUrl,
        backupRootDirectory: linked,
        getServerVersion: () => 170012,
        dump: () => assert.fail('A symbolic-link target must be rejected before any dump.'),
      }),
      /symbolic links are not allowed/,
    )
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
