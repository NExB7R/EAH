import test from 'node:test'
import assert from 'node:assert/strict'
import {
  assertQaProjectTarget, buildFixtureSlug, EAH_PRODUCTION_PROJECT_REF,
  getSupabaseProjectRef, QA_CLEANUP_CONFIRMATION,
} from './qa-fixture-policy.mjs'
const qaUrl = 'https://abcdefghijklmnopqrst.supabase.co'
test('extracts a Supabase project ref', () => assert.equal(getSupabaseProjectRef(qaUrl), 'abcdefghijklmnopqrst'))
test('rejects non-HTTPS URLs and non-Supabase hosts', () => {
  assert.throws(() => getSupabaseProjectRef('http://abcdefghijklmnopqrst.supabase.co'), /HTTPS/)
  assert.throws(() => getSupabaseProjectRef('https://example.com'), /Supabase project host/)
})
test('blocks EAH production even if it is allow-listed', () => {
  assert.throws(() => assertQaProjectTarget({
    supabaseUrl: 'https://' + EAH_PRODUCTION_PROJECT_REF + '.supabase.co',
    allowedProjectRef: EAH_PRODUCTION_PROJECT_REF,
  }), /production project/)
})
test('rejects mismatched allow-list and app database targets', () => {
  assert.throws(() => assertQaProjectTarget({ supabaseUrl: qaUrl, allowedProjectRef: 'zyxwvutsrqponmlkjihg' }), /does not match/)
  assert.throws(() => assertQaProjectTarget({
    supabaseUrl: qaUrl, allowedProjectRef: 'abcdefghijklmnopqrst',
    appSupabaseUrl: 'https://zyxwvutsrqponmlkjihg.supabase.co',
  }), /different Supabase projects/)
})
test('accepts a matching non-production project', () => {
  assert.equal(assertQaProjectTarget({
    supabaseUrl: qaUrl, allowedProjectRef: 'abcdefghijklmnopqrst', appSupabaseUrl: qaUrl,
  }), 'abcdefghijklmnopqrst')
})
test('builds distinct public and private batch-scoped slugs', () => {
  assert.equal(buildFixtureSlug('a1b2c3d4', 'restaurant'), 'eah-e2e-public-a1b2c3d4-restaurant')
  assert.equal(buildFixtureSlug('a1b2c3d4', 'draft', false), 'eah-qa-test-a1b2c3d4-draft')
  assert.throws(() => buildFixtureSlug('bad', 'draft'), /Invalid QA batch code/)
})
test('defines the exact all-batches cleanup confirmation', () => assert.equal(QA_CLEANUP_CONFIRMATION, 'REMOVE-ALL-EAH-QA-FIXTURES'))
