import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

test('synthetic QA seeder command is removed and direct execution is inert', () => {
  const scriptPath = fileURLToPath(new URL('./seed-qa-accounts.mjs', import.meta.url))
  const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  assert.equal(packageJson.scripts?.['qa:seed:accounts'], undefined)
  assert.equal(packageJson.scripts?.['test:e2e'], undefined)
  assert.equal(packageJson.scripts?.['test:e2e:ui'], undefined)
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
})

test('E2E workflow is blocked before checkout and receives no QA secrets', () => {
  const workflowPath = new URL('../../.github/workflows/e2e.yml', import.meta.url)
  const workflow = readFileSync(workflowPath, 'utf8')
  assert.match(workflow, /E2E is disabled by owner policy/)
  assert.match(workflow, /exit 1/)
  assert.doesNotMatch(workflow, /name: Checkout|actions\/checkout|actions\/setup-node/)
  assert.doesNotMatch(workflow, /secrets\.|vars\.|SUPABASE_SERVICE_ROLE_KEY|DEMO_BYPASS_QA_FILTER/)
})

test('all legacy seed SQL files fail closed without database writes', () => {
  const blockedFiles = [
    '../../docs/seeds/01-qa-businesses-50-2026-12-02.sql',
    '../../docs/seeds/02-qa-offers-2026-12-02.sql',
    '../../docs/seeds/03-qa-trending-boost-2026-12-02.sql',
    '../../docs/seeds/05-qa-ads-2026-12-02.sql',
    '../../docs/seeds/06-qa-dashboard-2026-12-02.sql',
    '../../docs/seeds/99-cleanup-qa-2026-12-02.sql',
    '../../docs/seeds/approve-customer1-reviews.sql',
    '../../docs/seeds/cleanup.sql',
    '../../docs/seeds/demo-businesses.sql',
    '../../docs/qa/2026-10-30-qa-seed.sql',
    '../../docs/qa/cleanup-demo-data.sql',
    '../../docs/qa/fixture-registry.sql',
  ]

  for (const relativePath of blockedFiles) {
    const sqlPath = new URL(relativePath, import.meta.url)
    const sql = readFileSync(sqlPath, 'utf8')

    assert.match(sql, /DO \$eah_owner_policy\$/)
    assert.match(sql, /RAISE EXCEPTION 'EAH (?:historical seed(?: or cleanup)? SQL|QA SQL|demo\/QA cleanup SQL) is disabled by owner policy/)
    assert.match(sql, /\$eah_owner_policy\$;/)
    assert.doesNotMatch(sql, /\b(?:INSERT\s+INTO|UPDATE\s+\w|DELETE\s+FROM|CREATE\s+TABLE|ALTER\s+TABLE)\b/i)
  }
})


test('retired historical SQL stays fail-closed', () => {
  const retiredFiles = [
    ['../../docs/qa/verify-launch.sql', 'verification'],
    ['../../docs/qa/verify-launch-unified.sql', 'verification'],
    ['../../docs/rollback/2026-12-09-activities-self-read-down.sql', 'rollback'],
    ['../../docs/rollback/2026-12-09-ads-insert-down.sql', 'rollback'],
    ['../../docs/rollback/2026-12-09-businesses-grants-down.sql', 'rollback'],
    ['../../docs/rollback/2026-12-09-orders-identity-down.sql', 'rollback'],
    ['../../docs/rollback/2026-12-09-profiles-read-down.sql', 'rollback'],
    ['../../docs/migrations/2026-09-25-normalize-profiles.sql', 'historical-one-off'],
  ]

  for (const [relativePath, kind] of retiredFiles) {
    const sql = readFileSync(new URL(relativePath, import.meta.url), 'utf8')
    const executableSql = sql
      .replace(/--.*$/gm, '')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/'(?:''|[^'])*'/g, "''")

    assert.match(sql, /DO \$eah_retired_(?:verification|rollback|oneoff)\$/)
    assert.match(sql, /RAISE EXCEPTION/)
    assert.match(sql, /\bEND;\s*\$eah_[a-z_]+\$;/i)
    assert.doesNotMatch(executableSql, /\b(?:CREATE|ALTER|DROP|GRANT|REVOKE|INSERT|UPDATE|DELETE|TRUNCATE|MERGE)\b/i)

    if (kind === 'verification') {
      assert.match(sql, /prohibited synthetic data/)
    } else if (kind === 'rollback') {
      assert.match(sql, /RETIRED \/ DISABLED BY OWNER POLICY/)
    } else {
      assert.match(sql, /RETIRED \/ ONE-OFF HISTORICAL DATA OPERATION/)
      assert.match(sql, /fixed test-role insert/)
    }
  }
})


test('secret history workflow scans all fetched refs with redaction and no artifact upload', () => {
  const workflowPath = new URL('../../.github/workflows/secret-history-scan.yml', import.meta.url)
  const workflow = readFileSync(workflowPath, 'utf8')

  assert.match(workflow, /fetch-depth: 0/)
  assert.match(workflow, /git --log-opts="--all" --redact/)
  assert.match(workflow, /--report-format=sarif/)
  assert.match(workflow, /--exit-code=1/)
  assert.match(workflow, /Potential findings: \$findings/)
  assert.doesNotMatch(workflow, /actions\/upload-artifact|GITLEAKS_ENABLE_UPLOAD_ARTIFACT/)
})

test('Playwright config refuses direct E2E execution before app startup', () => {
  const configPath = new URL('../playwright.config.ts', import.meta.url)
  const config = readFileSync(configPath, 'utf8')

  assert.match(config, /throw new Error\(/)
  assert.match(config, /Playwright E2E is disabled by owner policy/)
  assert.doesNotMatch(config, /loadEnvConfig|webServer:|defineConfig\(/)
})

test('Gitleaks false positives remain scoped to exact fingerprints', () => {
  const ignorePath = new URL('../../.gitleaksignore', import.meta.url)
  const entries = readFileSync(ignorePath, 'utf8').trim().split(/\r?\n/).filter(Boolean)

  assert.equal(entries.length, 7)
  assert.deepEqual(entries, [
    "eb493873c2af7d0f2e71d59b5ec54973b7706fe5:web/lib/actions/two-factor.test.ts:generic-api-key:125",
    "4181ecbefe1ac40a0ca383fe503d1fec87ed2bb0:web/lib/actions/two-factor.test.ts:generic-api-key:37",
    "9d8e59228056ce50149c7f292d1f271552957384:web/lib/auth/two-factor-crypto.test.ts:generic-api-key:6",
    "9d8e59228056ce50149c7f292d1f271552957384:web/lib/auth/two-factor-crypto.test.ts:generic-api-key:7",
    "21866605faf13cc0ea19748db2fa199b0c5f1dd1:docs/HANDOFF.md:generic-api-key:25",
    "531c5eb5b9ac8d7ddfa73927f1e9c73cf7b8f597:docs/PROGRESS.md:generic-api-key:19",
    "2120719c08a8baee981bb79be15fd12520273d7f:docs/NEW_SESSION_BRIEF.md:generic-api-key:11"
  ])
  assert.ok(entries.every((entry) => !entry.includes('*')))

  const cryptoTest = readFileSync(new URL('../lib/auth/two-factor-crypto.test.ts', import.meta.url), 'utf8')
  const actionTest = readFileSync(new URL('../lib/actions/two-factor.test.ts', import.meta.url), 'utf8')
  assert.ok(cryptoTest.includes("Buffer.alloc(32, 0x51).toString('hex')"))
  assert.ok(cryptoTest.includes("Buffer.alloc(32, 0xA2).toString('hex')"))
  assert.ok(!/['"][a-f0-9]{64}['"]/i.test(cryptoTest))
  assert.ok(actionTest.includes("secret: 'unit-test'"))
})

test('public smoke Playwright config is limited to no-database public pages', () => {
  const configPath = new URL('../playwright.public-smoke.config.ts', import.meta.url)
  const config = readFileSync(configPath, 'utf8')

  assert.ok(config.includes("testMatch: ['public-no-database.smoke.spec.ts']"))
  assert.ok(config.includes('127.0.0.1:9'))
  assert.ok(config.includes('eah-no-database-smoke-placeholder'))
  assert.ok(config.includes('local HTTP target'))
  assert.ok(!config.includes('EAH_E2E_'))
  assert.ok(!config.includes('DEMO_BYPASS_QA_FILTER'))
})

test('Knip skips only the disabled Playwright config and historical E2E specs', () => {
  const configPath = new URL('../knip.json', import.meta.url)
  const config = JSON.parse(readFileSync(configPath, 'utf8'))

  assert.deepEqual(config.playwright, { config: [], entry: [] })
  assert.ok(config.ignoreFiles.includes('e2e/**'))
  assert.ok(!config.ignoreFiles.includes('playwright.config.ts'))
  assert.ok(!config.ignoreFiles.includes('playwright.public-smoke.config.ts'))
  assert.ok(!config.ignoreFiles.includes('app/**'))
  assert.ok(!config.ignore.includes('app/**'))
})
