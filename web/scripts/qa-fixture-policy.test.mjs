import test from 'node:test'
import assert from 'node:assert/strict'
import {
  assertQaProjectTarget,
  buildFixtureSlug,
  EAH_PRODUCTION_PROJECT_REF,
  getSupabaseProjectRef,
  QA_CLEANUP_CONFIRMATION,
} from './qa-fixture-policy.mjs'

const qaUrl = 'https://abcdefghijklmnopqrst.supabase.co'

test('extracts a Supabase project ref', () => {
  assert.equal(getSupabaseProjectRef(qaUrl), 'abcdefghijklmnopqrst')
})

test('rejects non-HTTPS URLs', () => {
  assert.throws(() => getSupabaseProjectRef('http://abcdefghijklmnopqrst.supabase.co'), /HTTPS/)
})

test('rejects non-Supabase hosts', () => {
  assert.throws(() => getSupabaseProjectRef('https://example.com'), /Supabase project host/)
})

test('blocks the EAH production project even if it is allow-listed', () => {
  assert.throws(
    () => assertQaProjectTarget({
      supabaseUrl: 'https://' + EAH_PRODUCTION_PROJECT_REF + '.supabase.co',
      allowedProjectRef: EAH_PRODUCTION_PROJECT_REF,
    }),
    /production project/,
  )
})

test('rejects a mismatch between the URL and allow-list', () => {
  assert.throws(
    () => assertQaProjectTarget({ supabaseUrl: qaUrl, allowedProjectRef: 'zyxwvutsrqponmlkjihgfe' }),
    /does not match/,
  )
})

test('requires the local app and fixture runner to use the same project', () => {
  assert.throws(
    () => assertQaProjectTarget({
      supabaseUrl: qaUrl,
      allowedProjectRef: 'abcdefghijklmnopqrst',
      appSupabaseUrl: 'https://zyxwvutsrqponmlkjihgfe.supabase.co',
    }),
    /different Supabase projects/,
  )
})

test('accepts a matching non-production project', () => {
  assert.equal(
    assertQaProjectTarget({
      supabaseUrl: qaUrl,
      allowedProjectRef: 'abcdefghijklmnopqrst',
      appSupabaseUrl: qaUrl,
    }),
    'abcdefghijklmnopqrst',
  )
})

test('creates public fixture slugs matching the Playwright E2E contract', () => {
  assert.match(buildFixtureSlug('a1b2c3d4', 'restaurant'), /^eah-e2e-public-[a-z0-9-]+$/)
})

test('keeps draft fixtures on a non-public slug prefix', () => {
  assert.equal(buildFixtureSlug('a1b2c3d4', 'draft', false), 'eah-qa-test-a1b2c3d4-draft')
})

test('defines an exact phrase for explicit bulk cleanup', () => {
  assert.equal(QA_CLEANUP_CONFIRMATION, 'REMOVE-ALL-EAH-QA-FIXTURES')
})
