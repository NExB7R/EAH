import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

test('synthetic QA account seeder exits before accessing Supabase', () => {
  const scriptPath = fileURLToPath(new URL('./seed-qa-accounts.mjs', import.meta.url))
  const env = { ...process.env }

  for (const key of [
    'EAH_QA_SUPABASE_URL',
    'EAH_QA_SERVICE_ROLE_KEY',
    'EAH_QA_ALLOWED_PROJECT_REF',
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  ]) {
    delete env[key]
  }

  const result = spawnSync(process.execPath, [scriptPath], {
    encoding: 'utf8',
    timeout: 10_000,
    env,
  })

  assert.ifError(result.error)
  assert.equal(result.status, 1)
  assert.equal(result.signal, null)
  assert.equal(result.stdout, '')
  assert.match(result.stderr, /Disabled by owner policy/)
});
