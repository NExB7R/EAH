import assert from 'node:assert/strict';
import test from 'node:test';

import {
  extractSupabaseProjectRef,
  validateQaDatabaseTarget,
} from './verify-qa-db-target.mjs';

const QA_PROJECT_REF = 'qtuiklyvlboazwcgyvoz';
const OTHER_PROJECT_REF = 'abcdefghijabcdefghij';
const PRODUCTION_PROJECT_REF = 'npmpiivmdksdirrumbmt';

test('accepts the exact dedicated QA project on a direct database endpoint', () => {
  const url = `postgresql://postgres:placeholder@db.${QA_PROJECT_REF}.supabase.co:5432/postgres`;

  assert.equal(validateQaDatabaseTarget(url, QA_PROJECT_REF), QA_PROJECT_REF);
});

test('accepts the exact dedicated QA project on a Supabase session pooler endpoint', () => {
  const url = `postgresql://postgres.${QA_PROJECT_REF}:placeholder@aws-0-eu-central-1.pooler.supabase.com:6543/postgres`;

  assert.equal(validateQaDatabaseTarget(url, QA_PROJECT_REF), QA_PROJECT_REF);
});

test('rejects a database endpoint for a different Supabase project', () => {
  const url = `postgresql://postgres:placeholder@db.${OTHER_PROJECT_REF}.supabase.co:5432/postgres`;

  assert.throws(() => validateQaDatabaseTarget(url, QA_PROJECT_REF), /does not match/);
});

test('rejects the primary EAH project even when it is supplied as the allow-list value', () => {
  const url = `postgresql://postgres:placeholder@db.${PRODUCTION_PROJECT_REF}.supabase.co:5432/postgres`;

  assert.throws(
    () => validateQaDatabaseTarget(url, PRODUCTION_PROJECT_REF),
    /dedicated non-production QA project/,
  );
});

test('rejects a Supabase pooler username that does not identify the allow-listed project', () => {
  const url = `postgresql://postgres.${OTHER_PROJECT_REF}:placeholder@aws-0-eu-central-1.pooler.supabase.com:6543/postgres`;

  assert.throws(() => validateQaDatabaseTarget(url, QA_PROJECT_REF), /does not match/);
});

test('rejects a non-Supabase endpoint', () => {
  const url = 'postgresql://postgres:placeholder@db.example.com:5432/postgres';

  assert.throws(() => extractSupabaseProjectRef(url), /not a recognized Supabase/);
});

test('rejects non-PostgreSQL schemes', () => {
  assert.throws(
    () => extractSupabaseProjectRef('https://db.example.com/postgres'),
    /must use postgres/,
  );
});

test('rejects missing or malformed project references', () => {
  const url = `postgresql://postgres:placeholder@db.${QA_PROJECT_REF}.supabase.co:5432/postgres`;

  assert.throws(() => validateQaDatabaseTarget(url, ''), /must identify/);
  assert.throws(() => validateQaDatabaseTarget(url, 'short-ref'), /must identify/);
});
