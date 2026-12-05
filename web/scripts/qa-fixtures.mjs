import { dirname, resolve } from 'node:path'
import { existsSync, readFileSync, unlinkSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
import {
  assertQaProjectTarget, getBatchCleanupConfirmation, orderFixtureRecordsForCleanup,
  QA_CLEANUP_CONFIRMATION, classifyOrderCounterCleanup,
} from './qa-fixture-policy.mjs'
const webDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '..')

export function parseCommand(argv) {
  const [command = 'help', ...tokens] = argv
  const options = { all: false, batchCode: null, confirm: null, dryRun: false }
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index]
    if (token === '--all') options.all = true
    else if (token === '--dry-run') options.dryRun = true
    else if (token === '--batch') options.batchCode = tokens[++index] || null
    else if (token.startsWith('--batch=')) options.batchCode = token.slice(8)
    else if (token === '--confirm') options.confirm = tokens[++index] || null
    else if (token.startsWith('--confirm=')) options.confirm = token.slice(10)
    else throw new Error('Unknown QA fixture option: ' + token)
  }
  if (!['help', 'list', 'cleanup'].includes(command)) throw new Error('Use: qa:fixtures [list | cleanup --batch CODE | cleanup --all].')
  if (command === 'cleanup' && options.all === Boolean(options.batchCode)) throw new Error('Choose exactly one cleanup target: --all or --batch CODE.')
  if (options.batchCode && !/^[a-f0-9]{8}$/.test(options.batchCode)) throw new Error('Batch code must be exactly eight lowercase hexadecimal characters.')
  if (options.confirm && options.dryRun) throw new Error('Do not combine --confirm with --dry-run.')
  return { command, ...options }
}
function printHelp() {
  console.log([
    'EAH QA fixture registry', '', 'Commands:',
    '  npm run qa:fixtures -- list',
    '  npm run qa:fixtures -- cleanup --batch a1b2c3d4',
    '  npm run qa:fixtures -- cleanup --batch a1b2c3d4 --confirm CLEAN-EAH-QA-BATCH-a1b2c3d4',
    '  npm run qa:fixtures -- cleanup --all',
    '  npm run qa:fixtures -- cleanup --all --confirm ' + QA_CLEANUP_CONFIRMATION, '',
    'Cleanup is preview-only unless the exact confirmation and EAH_QA_ALLOW_FIXTURE_CLEANUP=yes are supplied.',
    'Production EAH fixture cleanup requires the explicit pre-launch mode, owner confirmation and a verified private backup.',
  ].join('\n'))
}
function requireQaEnvironment() {
  const supabaseUrl = process.env.EAH_QA_SUPABASE_URL
  const serviceRoleKey = process.env.EAH_QA_SERVICE_ROLE_KEY
  const allowedProjectRef = process.env.EAH_QA_ALLOWED_PROJECT_REF
  const appSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!appSupabaseUrl) throw new Error('Set NEXT_PUBLIC_SUPABASE_URL to the same EAH database before fixture cleanup.')
  assertQaProjectTarget({
    supabaseUrl,
    allowedProjectRef,
    appSupabaseUrl,
    targetMode: process.env.EAH_QA_TARGET_MODE,
    prelaunchConfirmation: process.env.EAH_PRELAUNCH_CONFIRMATION,
    backupManifestPath: process.env.EAH_PRELAUNCH_BACKUP_MANIFEST,
  })
  if (!serviceRoleKey) throw new Error('Set EAH_QA_SERVICE_ROLE_KEY; generic service keys are not accepted.')
  return { supabaseUrl, serviceRoleKey }
}
async function loadBatches(supabase) {
  const batches = []
  const size = 500
  for (let start = 0; ; start += size) {
    const { data, error } = await supabase.from('eah_qa_fixture_batches')
      .select('id, batch_code, status, created_at, updated_at, cleaned_at, summary')
      .order('created_at', { ascending: false }).range(start, start + size - 1)
    if (error) throw new Error('Could not read the QA registry. Install docs/qa/fixture-registry.sql on the isolated QA project.')
    batches.push(...(data || []))
    if (!data || data.length < size) return batches
  }
}
async function loadRecords(supabase, batchId) {
  const records = []
  const size = 500
  for (let start = 0; ; start += size) {
    const { data, error } = await supabase.from('eah_qa_fixture_records')
      .select('id, sequence_no, fixture_key, table_name, record_key')
      .eq('batch_id', batchId).order('sequence_no', { ascending: false })
      .range(start, start + size - 1)
    if (error) throw new Error('Could not read the registered fixture records.')
    records.push(...(data || []))
    if (!data || data.length < size) return orderFixtureRecordsForCleanup(records)
  }
}
async function countRecords(supabase, batchId) {
  const { count, error } = await supabase.from('eah_qa_fixture_records')
    .select('id', { count: 'exact', head: true }).eq('batch_id', batchId)
  if (error) throw new Error('Could not count the fixture records.')
  return count || 0
}
async function listBatches(supabase) {
  const batches = await loadBatches(supabase)
  if (!batches.length) return console.log('No fixture batches are registered. No data was changed.')
  for (const batch of batches) {
    console.log(batch.batch_code + ' | ' + batch.status + ' | ' +
      await countRecords(supabase, batch.id) + ' registered record(s) | ' + batch.created_at)
  }
  console.log('Registry metadata is retained after cleanup as an audit trail.')
}
async function cleanupOrderCounter(supabase, recordKey) {
  const { data: current, error: readError } = await supabase
    .from('order_counters')
    .select('year_month, last_seq')
    .eq('year_month', recordKey.year_month)
    .maybeSingle()
  if (readError) throw new Error('order_counter_lookup_failed')

  const decision = classifyOrderCounterCleanup(current, recordKey)
  if (decision.action === 'missing') return { deleted: 0, restored: 0, retained: 0 }
  if (decision.action === 'retain') {
    return { deleted: 0, restored: 0, retained: 1, reason: decision.reason }
  }

  if (decision.action === 'delete') {
    const { count, error } = await supabase.from('order_counters')
      .delete({ count: 'exact' })
      .eq('year_month', recordKey.year_month)
      .eq('last_seq', recordKey.expected_last_seq)
    if (error) throw new Error('order_counter_delete_failed')
    if (count === 1) return { deleted: 1, restored: 0, retained: 0 }
  } else if (decision.action === 'restore') {
    const { count, error } = await supabase.from('order_counters')
      .update({
        last_seq: decision.previous.last_seq,
        updated_at: decision.previous.updated_at,
      }, { count: 'exact' })
      .eq('year_month', recordKey.year_month)
      .eq('last_seq', recordKey.expected_last_seq)
    if (error) throw new Error('order_counter_restore_failed')
    if (count === 1) return { deleted: 0, restored: 1, retained: 0 }
  }

  // A real order may have incremented the row between the read and conditional write.
  // Keep that newer value; lowering it could reuse a real order number.
  const { data: afterRace, error: raceError } = await supabase
    .from('order_counters')
    .select('year_month, last_seq')
    .eq('year_month', recordKey.year_month)
    .maybeSingle()
  if (raceError) throw new Error('order_counter_race_verification_failed')
  const retryDecision = classifyOrderCounterCleanup(afterRace, recordKey)
  if (retryDecision.action === 'missing') return { deleted: 0, restored: 0, retained: 0 }
  if (retryDecision.action === 'retain') {
    return { deleted: 0, restored: 0, retained: 1, reason: retryDecision.reason }
  }
  throw new Error('order_counter_changed_during_cleanup')
}

async function deleteRecord(supabase, record) {
  const key = record.record_key
  if (record.table_name === 'auth.users') {
    const { error: lookupError } = await supabase.auth.admin.getUserById(key.id)
    if (lookupError && (lookupError.status === 404 || lookupError.code === 'user_not_found')) return 0
    if (lookupError) throw new Error('auth_lookup_failed')
    const { error } = await supabase.auth.admin.deleteUser(key.id)
    if (error) throw new Error('auth_delete_failed')
    return 1
  }
  if (record.table_name === 'order_counters') return cleanupOrderCounter(supabase, key)
  if (record.table_name === 'storage_object') {
    const { data, error } = await supabase.storage.from(key.bucket).remove([key.path])
    if (error) throw new Error('storage_delete_failed')
    return data ? data.length : 0
  }
  const table = record.table_name
  const { count, error: lookupError } = await supabase.from(table)
    .select('*', { count: 'exact', head: true }).match(key)
  if (lookupError) throw new Error('lookup_failed:' + table)
  if (count === 0) return 0
  if (count !== 1) throw new Error('non_unique_fixture_key:' + table)
  const { count: deleted, error } = await supabase.from(table).delete({ count: 'exact' }).match(key)
  if (error || deleted !== 1) throw new Error('delete_failed:' + table)
  return 1
}
async function setBatchStatus(supabase, batchId, fields) {
  const { error } = await supabase.from('eah_qa_fixture_batches')
    .update({ ...fields, updated_at: new Date().toISOString() }).eq('id', batchId)
  if (error) throw new Error('Could not update QA fixture batch status.')
}
function removeLocalCredentials(batchCode) {
  const path = resolve(webDirectory, '.qa-test-credentials-' + batchCode + '.local.json')
  if (!existsSync(path)) return
  try {
    const credentials = JSON.parse(readFileSync(path, 'utf8'))
    if (credentials.batchCode === batchCode) {
      unlinkSync(path)
      console.log('Removed local credentials for batch ' + batchCode + '.')
    }
  } catch {
    console.error('Local credentials file could not be verified; inspect it manually: ' + path)
  }
}
async function cleanupBatch(supabase, batch, dryRun) {
  if (batch.status === 'cleaned') {
    console.log('Batch ' + batch.batch_code + ' is already cleaned.')
    return { deleted: 0, failed: 0 }
  }
  const records = await loadRecords(supabase, batch.id)
  const counts = new Map()
  for (const row of records) counts.set(row.table_name, (counts.get(row.table_name) || 0) + 1)
  console.log('Batch ' + batch.batch_code + ': ' + records.length + ' registered record(s).')
  for (const [table, count] of counts) console.log('  ' + table + ': ' + count)
  if (dryRun) {
    console.log('DRY RUN — no status or data was changed.')
    return { deleted: 0, failed: 0 }
  }
  await setBatchStatus(supabase, batch.id, { status: 'cleaning' })
  const failures = []
  const deletedByTable = {}
  const restoredByTable = {}
  const retainedByTable = {}
  for (const row of records) {
    try {
      const result = await deleteRecord(supabase, row)
      if (typeof result === 'number') {
        deletedByTable[row.table_name] = (deletedByTable[row.table_name] || 0) + result
      } else {
        if (result.deleted) deletedByTable[row.table_name] = (deletedByTable[row.table_name] || 0) + result.deleted
        if (result.restored) restoredByTable[row.table_name] = (restoredByTable[row.table_name] || 0) + result.restored
        if (result.retained) retainedByTable[row.table_name] = (retainedByTable[row.table_name] || 0) + result.retained
      }
    } catch {
      failures.push({ sequence: row.sequence_no, table: row.table_name })
      console.error('Cleanup failed for sequence ' + row.sequence_no + ' (' + row.table_name + '); batch remains retryable.')
    }
  }
  const finishedAt = new Date().toISOString()
  const status = failures.length ? 'cleanup_failed' : 'cleaned'
  await setBatchStatus(supabase, batch.id, {
    status, cleaned_at: failures.length ? null : finishedAt,
    summary: {
      ...(batch.summary && typeof batch.summary === 'object' ? batch.summary : {}),
      cleanup: { finished_at: finishedAt, deleted_by_table: deletedByTable, restored_by_table: restoredByTable, retained_by_table: retainedByTable, failed_records: failures.length, failures },
    },
  })
  if (!failures.length) removeLocalCredentials(batch.batch_code)
  const total = Object.values(deletedByTable).reduce((sum, value) => sum + value, 0)
  const restored = Object.values(restoredByTable).reduce((sum, value) => sum + value, 0)
  const retained = Object.values(retainedByTable).reduce((sum, value) => sum + value, 0)
  console.log('Batch ' + batch.batch_code + ': ' + status + '. Deleted ' + total + ' row(s), safely restored ' + restored + ' counter row(s), retained ' + retained + ' counter row(s) advanced by concurrent orders; ' + failures.length + ' need retry.')
  return { deleted: total, restored, retained, failed: failures.length }
}
async function cleanupBatches(supabase, options) {
  const batches = await loadBatches(supabase)
  const selected = options.all
    ? batches.filter((batch) => batch.status !== 'cleaned')
    : batches.filter((batch) => batch.batch_code === options.batchCode)
  if (!selected.length) return console.log('No eligible QA batch matched. No data was changed.')
  const expected = options.all ? QA_CLEANUP_CONFIRMATION : getBatchCleanupConfirmation(options.batchCode)
  const dryRun = options.dryRun || options.confirm !== expected
  if (!dryRun && process.env.EAH_QA_ALLOW_FIXTURE_CLEANUP !== 'yes') {
    throw new Error('Set EAH_QA_ALLOW_FIXTURE_CLEANUP=yes only after reviewing the exact target and dry-run output.')
  }
  if (dryRun && options.confirm && options.confirm !== expected) throw new Error('Confirmation phrase does not match the requested cleanup target.')
  if (dryRun) console.log('Cleanup is preview-only. Repeat with the exact confirmation phrase to delete.')
  let deleted = 0
  let restored = 0
  let retained = 0
  let failed = 0
  for (const batch of selected) {
    const result = await cleanupBatch(supabase, batch, dryRun)
    deleted += result.deleted
    restored += result.restored ?? 0
    retained += result.retained ?? 0
    failed += result.failed
  }
  if (!dryRun) {
    console.log('Cleanup finished: ' + deleted + ' row(s) deleted, ' + restored + ' monthly counter(s) restored, ' + retained + ' counter(s) retained after concurrent orders, and ' + failed + ' record(s) failed.')
    console.log('Registry rows are retained as the permanent cleanup audit trail.')
  }
}
async function main(argv) {
  const options = parseCommand(argv)
  if (options.command === 'help') return printHelp()
  const { loadEnvConfig } = require('@next/env')
  loadEnvConfig(webDirectory)
  const { supabaseUrl, serviceRoleKey } = requireQaEnvironment()
  const { createClient } = await import('@supabase/supabase-js')
  const supabase = createClient(supabaseUrl, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } })
  if (options.command === 'list') return listBatches(supabase)
  return cleanupBatches(supabase, options)
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error) => {
    console.error('[qa-fixtures] Stopped safely:', error instanceof Error ? error.message : 'Unknown error')
    process.exitCode = 1
  })
}
