import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import {
  extractRlsPgtapTestFiles,
  parseLocalStatusDatabaseUrl,
  summarizeRlsAuditCsv,
  validateLocalRestoreDatabaseUrl,
} from './restore-qa-drill.mjs'

const webDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const workflowPath = resolve(webDirectory, '../.github/workflows/quality.yml')

test('accepts only the disposable local Supabase PostgreSQL endpoint', () => {
  const url = 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
  const parsed = validateLocalRestoreDatabaseUrl(url)

  assert.equal(parsed.hostname, '127.0.0.1')
  assert.equal(parsed.port, '54322')
  assert.equal(parsed.pathname, '/postgres')
})

test('rejects remote, wrong-port, wrong-role and unexpected local database URLs', () => {
  const rejected = [
    'postgresql://postgres:secret@db.qtuiklyvlboazwcgyvoz.supabase.co:5432/postgres',
    'postgresql://postgres:secret@127.0.0.1:6543/postgres',
    'postgresql://authenticated:secret@127.0.0.1:54322/postgres',
    'postgresql://postgres:secret@127.0.0.1:54322/other',
    'postgresql://postgres:secret@127.0.0.1:54322/postgres?sslmode=require',
    'https://127.0.0.1:54322/postgres',
  ]

  for (const url of rejected) {
    assert.throws(() => validateLocalRestoreDatabaseUrl(url))
  }
})

test('extracts only the selected canonical pgTAP SQL tests from Quality Gate', () => {
  const workflow = readFileSync(workflowPath, 'utf8')
  const files = extractRlsPgtapTestFiles(workflow)

  assert.equal(files.length, 26)
  assert.equal(new Set(files).size, 26)
  assert.ok(files.includes('security-boundary-catalog.test.sql'))
  assert.ok(files.includes('order-request-customer-identity.test.sql'))
})

test('rejects an incomplete or duplicate pgTAP workflow test list', () => {
  const shortWorkflow = [
    '      - name: Run RLS and admin policy regression tests',
    '        run: supabase test db supabase/tests/one.test.sql --db-url "$SUPABASE_DB_URL"',
  ].join('\n')

  assert.throws(() => extractRlsPgtapTestFiles(shortWorkflow), /exact 26-file/)
})

test('extracts the disposable database URL from Supabase local status without accepting arbitrary fields', () => {
  const output = [
    'API_URL=http://127.0.0.1:54321',
    'DB_URL="postgresql://postgres:postgres@127.0.0.1:54322/postgres"',
    'ANON_KEY=local-only-placeholder',
  ].join('\n')

  assert.equal(
    parseLocalStatusDatabaseUrl(output),
    'postgresql://postgres:postgres@127.0.0.1:54322/postgres',
  )
  assert.throws(() => parseLocalStatusDatabaseUrl('API_URL=http://127.0.0.1:54321'), /did not return DB_URL/)
})

 
test('summarizes read-only RLS audit output without retaining database object names', () => {
  const summary = summarizeRlsAuditCsv([
    '"1_no_rls","public.accounts","CRITICAL: RLS disabled"',
    '"2_using_true","public.businesses","CRITICAL: USING (true)"',
    '"2_using_true","public.businesses_archive","CRITICAL: USING (true)"',
    '"5_sensitive_cols","profiles.phone","INFO: sensitive column"',
  ].join('\\n'))

  assert.deepEqual(summary, {
    rowCount: 4,
    byCheck: {
      '1_no_rls': 1,
      '2_using_true': 2,
      '5_sensitive_cols': 1,
    },
  })
  assert.equal(JSON.stringify(summary).includes('businesses'), false)
  assert.equal(JSON.stringify(summary).includes('phone'), false)
})

test('rejects malformed read-only RLS audit CSV instead of reporting an incomplete summary', () => {
  assert.throws(
    () => summarizeRlsAuditCsv('"unexpected","shape"'),
    /unexpected result shape/,
  )
  assert.throws(
    () => summarizeRlsAuditCsv('"unterminated'),
    /malformed CSV/,
  )
})
