import test from 'node:test'
import assert from 'node:assert/strict'
import {
  getBatchCleanupConfirmation, orderFixtureRecordsForCleanup, QA_FIXTURE_TABLES,
  validateFixtureRecord,
} from './qa-fixture-policy.mjs'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
function record(sequence_no, table_name = 'businesses', record_key = { id: 'row-' + sequence_no }) {
  return { id: 'record-' + sequence_no, sequence_no, table_name, record_key }
}
test('table allow-list includes Auth and Storage but not the registry itself', () => {
  assert.ok(QA_FIXTURE_TABLES.includes('auth.users'))
  assert.ok(QA_FIXTURE_TABLES.includes('storage_object'))
  assert.ok(QA_FIXTURE_TABLES.includes('order_counters'))
  assert.ok(!QA_FIXTURE_TABLES.includes('eah_qa_fixture_batches'))
})
test('cleanup order reverses creation sequence', () => {
  const rows = orderFixtureRecordsForCleanup([
    record(1, 'auth.users', { id: 'auth-id' }), record(3), record(2, 'profiles', { id: 'profile-id' }),
  ])
  assert.deepEqual(rows.map((row) => row.sequence_no), [3, 2, 1])
})
test('rejects unknown tables, empty keys, non-finite values and unsafe keys', () => {
  assert.throws(() => validateFixtureRecord(record(1, 'public.users', { id: 'x' })), /Unsupported/)
  assert.throws(() => validateFixtureRecord(record(1, 'profiles', {})), /between one and three/)
  assert.throws(() => validateFixtureRecord(record(1, 'profiles', { id: Number.NaN })), /finite scalar/)
  assert.throws(() => validateFixtureRecord(record(1, 'profiles', { id: '   ' })), /finite scalar/)
})
test('Auth records can only target one user id', () => {
  assert.throws(() => validateFixtureRecord(record(1, 'auth.users', { email: 'qa@example.com' })), /Auth user id/)
  assert.deepEqual(validateFixtureRecord(record(1, 'auth.users', { id: 'auth-id' })).record_key, { id: 'auth-id' })
})
test('Storage keys need a bucket and traversal-safe relative object path', () => {
  assert.throws(() => validateFixtureRecord(record(1, 'storage_object', { bucket: 'media', path: '../x.webp' })), /safe bucket/)
  assert.throws(() => validateFixtureRecord(record(1, 'storage_object', { bucket: 'media', path: '/x.webp' })), /safe bucket/)
  assert.doesNotThrow(() => validateFixtureRecord(record(1, 'storage_object', { bucket: 'media', path: 'batch/x.webp' })))
})
test('batch deletion has its own confirmation phrase', () => {
  assert.equal(getBatchCleanupConfirmation('a1b2c3d4'), 'CLEAN-EAH-QA-BATCH-a1b2c3d4')
  assert.throws(() => getBatchCleanupConfirmation('bad'), /Invalid QA batch code/)
})
test('automated QA fixture cleanup command is removed and the entrypoint is inert', () => {
  const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  assert.equal(packageJson.scripts?.['qa:fixtures'], undefined)

  const scriptPath = fileURLToPath(new URL('./qa-fixtures.mjs', import.meta.url))
  const env = { ...process.env }
  for (const key of [
    'EAH_QA_SUPABASE_URL',
    'EAH_QA_SERVICE_ROLE_KEY',
    'EAH_QA_ALLOWED_PROJECT_REF',
    'NEXT_PUBLIC_SUPABASE_URL',
  ]) delete env[key]

  const result = spawnSync(process.execPath, [scriptPath, 'cleanup', '--all', '--confirm', 'CLEAN-EAH-QA-FIXTURES'], {
    encoding: 'utf8',
    timeout: 10_000,
    env,
  })
  assert.ifError(result.error)
  assert.equal(result.status, 1)
  assert.equal(result.signal, null)
  assert.equal(result.stdout, '')
  assert.match(result.stderr, /Disabled by owner policy/)
})
