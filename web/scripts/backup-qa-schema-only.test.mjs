import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { createQaBackup, EAH_QA_PROJECT_REF } from './backup-qa.mjs'

const qaUrl = `postgresql://postgres.${EAH_QA_PROJECT_REF}:qa-only@aws-0-eu-central-1.pooler.supabase.com:5432/postgres?sslmode=require`

test('schema-only export reads QA schema without roles or application row data', async () => {
  const root = mkdtempSync(join(tmpdir(), 'eah-qa-schema-only-'))
  const calls = []
  try {
    const result = await createQaBackup({
      databaseUrl: qaUrl,
      backupRootDirectory: join(root, 'private-backups'),
      now: new Date('2026-12-31T00:00:00.000Z'),
      includeRoles: false,
      includeData: false,
      getServerVersion: () => 170012,
      dump: (_url, args, outputPath) => {
        calls.push(args)
        writeFileSync(outputPath, '-- schema-only test fixture\\n', { mode: 0o600, flag: 'wx' })
      },
    })

    assert.deepEqual(calls, [[]])
    assert.deepEqual(
      result.files.map((file) => file.name),
      ['schema.sql'],
    )
    assert.equal(result.manifest.roles_included, false)
    assert.equal(result.manifest.data_included, false)
    assert.equal(result.manifest.auth_schema_included, false)
    assert.equal(result.manifest.storage_schema_included, false)
    assert.equal(result.manifest.storage_object_bytes_included, false)
    assert.equal(result.manifest.restore_drill, 'NOT_VERIFIED')
    assert.ok(result.files[0].sha256.match(/^[a-f0-9]{64}$/))
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('schema-only export rejects non-boolean inclusion flags before connecting', async () => {
  let connected = false
  await assert.rejects(
    createQaBackup({
      databaseUrl: qaUrl,
      includeRoles: 'false',
      includeData: false,
      getServerVersion: () => {
        connected = true
        return 170012
      },
      dump: () => assert.fail('No dump must run'),
    }),
    /must be explicit booleans/,
  )
  assert.equal(connected, false)
})

test('schema-only export still rejects a Production database URL', async () => {
  await assert.rejects(
    createQaBackup({
      databaseUrl:
        'postgresql://postgres:secret@db.npmpiivmdksdirrumbmt.supabase.co:5432/postgres?sslmode=require',
      includeRoles: false,
      includeData: false,
      getServerVersion: () => assert.fail('Project guard must run before server version check'),
      dump: () => assert.fail('No dump must run'),
    }),
    /dedicated EAH QA project/,
  )
})
