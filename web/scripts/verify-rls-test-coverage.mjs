import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url))
const repositoryRoot = path.resolve(scriptDirectory, '../..')
const testDirectory = path.join(repositoryRoot, 'web/supabase/tests')
const workflowPath = path.join(repositoryRoot, '.github/workflows/quality.yml')
const isolatedDrillWorkflowPath = path.join(
  repositoryRoot,
  '.github/workflows/qa-isolated-security-migration-drill.yml',
)
const matrixPath = path.join(
  repositoryRoot,
  'docs/operations/RLS_TEST_COVERAGE_MATRIX_2026-12-19.md',
)
const baselinePath = path.join(repositoryRoot, 'web/supabase/qa-baseline/manifest.json')
const migrationRunnerPath = path.join(scriptDirectory, 'verify-qa-schema-baseline.mjs')
const restoreRunnerPath = path.join(scriptDirectory, 'qa-restore-drill.mjs')
const scannerPath = path.join(scriptDirectory, 'verify-rls-tests-read-only.mjs')

function fail(message) {
  process.stderr.write('RLS test coverage guard: ' + message + String.fromCharCode(10))
  process.exitCode = 1
}

function readSection(markdown, heading) {
  const start = markdown.indexOf(heading)
  if (start < 0) throw new Error('Missing coverage matrix section: ' + heading)
  const contentStart = markdown.indexOf(String.fromCharCode(10), start) + 1
  const next = markdown.indexOf(String.fromCharCode(10) + '## ', contentStart)
  return markdown.slice(contentStart, next < 0 ? undefined : next)
}

function extractTestFiles(section) {
  return [...section.matchAll(/`([A-Za-z0-9._-]+\.test\.sql)`/g)].map((match) => match[1])
}

function assertUnique(name, files) {
  if (new Set(files).size !== files.length)
    throw new Error(name + ' contains duplicate SQL test filenames.')
}

try {
  const workflow = readFileSync(workflowPath, 'utf8')
  const isolatedWorkflow = readFileSync(isolatedDrillWorkflowPath, 'utf8')
  const matrix = readFileSync(matrixPath, 'utf8')
  const runner = readFileSync(restoreRunnerPath, 'utf8')
  const migrationRunner = readFileSync(migrationRunnerPath, 'utf8')
  const scanner = readFileSync(scannerPath, 'utf8')
  const manifest = JSON.parse(readFileSync(baselinePath, 'utf8'))

  const selected = extractTestFiles(readSection(matrix, '## Selected read-only pgTAP files'))
  const excluded = extractTestFiles(readSection(matrix, '## Excluded legacy tests'))
  const deferred = extractTestFiles(readSection(matrix, '## Deferred behavioral RPC test'))
  assertUnique('Selected tests', selected)
  assertUnique('Excluded tests', excluded)
  assertUnique('Deferred tests', deferred)
  const allClassified = [...selected, ...excluded, ...deferred]
  assertUnique('Coverage matrix', allClassified)

  const actual = readdirSync(testDirectory)
    .filter((name) => name.endsWith('.test.sql'))
    .sort()
  const classified = [...allClassified].sort()
  if (JSON.stringify(actual) !== JSON.stringify(classified)) {
    throw new Error(
      'Coverage matrix does not partition the repository SQL tests. Unclassified: ' +
        actual.filter((name) => !classified.includes(name)).join(', ') +
        '; missing from tree: ' +
        classified.filter((name) => !actual.includes(name)).join(', '),
    )
  }

  if (
    actual.length !== 36 ||
    selected.length !== 28 ||
    excluded.length !== 7 ||
    deferred.length !== 1
  ) {
    throw new Error(
      'Unexpected SQL test inventory counts; expected 36 = 28 selected + 7 excluded + 1 deferred.',
    )
  }

  // Normal CI must never apply DDL, ACLs, migrations or data to the persistent hosted QA project.
  if (
    workflow.includes('  rls-tests:') ||
    workflow.includes('SUPABASE_DB_URL') ||
    workflow.includes('--apply-default-acl') ||
    workflow.includes('--apply-schema') ||
    workflow.includes('--apply-migrations') ||
    !workflow.includes('Database security tests NOT RUN') ||
    !workflow.includes('The previous remote-DDL path has been removed')
  ) {
    throw new Error(
      'The normal quality workflow must keep live QA database tests explicitly NOT RUN and contain no hosted DDL path.',
    )
  }

  for (const flag of ['--apply-default-acl', '--apply-schema', '--apply-migrations']) {
    if (!migrationRunner.includes(flag))
      throw new Error('The legacy verifier must reject the hosted write flag: ' + flag)
  }
  if (
    !migrationRunner.includes('Direct hosted QA ACL mutation is disabled') ||
    !migrationRunner.includes('Direct hosted QA schema application is disabled') ||
    !migrationRunner.includes('Direct hosted QA migration application is disabled')
  ) {
    throw new Error(
      'The legacy baseline verifier must fail closed on every hosted QA write helper.',
    )
  }
  if (manifest.status !== 'NOT_READY') {
    throw new Error(
      'The canonical QA baseline must remain NOT_READY until independent lineage/restore evidence is approved.',
    )
  }

  const drillTests = [
    'supabase/tests/phone-search-privacy.test.sql',
    'supabase/tests/system-health-runs-privacy.test.sql',
    'supabase/tests/public-table-acl-hardening.test.sql',
  ]
  const drillMigrations = [
    'supabase/migrations/20261231120000_enable_rls_private_phone_search_hmac_keys.sql',
    'supabase/migrations/20261231130000_create_system_health_runs.sql',
    'supabase/migrations/20261231140000_harden_public_table_and_sequence_privileges.sql',
  ]
  for (const testFile of drillTests) {
    if (!selected.includes(path.basename(testFile))) {
      throw new Error(
        'An isolated drill pgTAP suite is missing from the selected read-only inventory: ' +
          testFile,
      )
    }
  }
  for (const migrationFile of drillMigrations) {
    readFileSync(path.join(repositoryRoot, 'web', migrationFile), 'utf8')
  }
  if (
    !isolatedWorkflow.includes('workflow_dispatch:') ||
    !isolatedWorkflow.includes('RUN-EAH-QA-ISOLATED-SECURITY-DRILL') ||
    !isolatedWorkflow.includes('EAH_QA_DATABASE_URL') ||
    isolatedWorkflow.includes('SUPABASE_DB_URL') ||
    !isolatedWorkflow.includes('127.0.0.1:5432/eah_restore') ||
    isolatedWorkflow.includes('npmpiivmdksdirrumbmt') ||
    !isolatedWorkflow.includes('node scripts/qa-restore-drill.mjs')
  ) {
    throw new Error(
      'The isolated drill must be manually confirmed, QA-source-only, and target only the disposable loopback database.',
    )
  }
  for (const required of [
    'includeRoles: false',
    'includeData: false',
    'assertApplicationTablesEmpty',
    'runApprovedPgTapTests',
  ]) {
    if (!runner.includes(required))
      throw new Error(
        'The isolated restore runner is missing a required data-safety control: ' + required,
      )
  }
  if (runner.split('assertEmptyTables(targetUrl)').length - 1 !== 3) {
    throw new Error(
      'The isolated restore runner must prove public/private tables remain empty at each of its three stage gates.',
    )
  }
  if (!runner.includes('supabase') || !runner.includes("'test', 'db'")) {
    throw new Error(
      'The isolated drill must use the Supabase pgTAP runner exit status, not psql alone.',
    )
  }

  const readOnlyScanner = readFileSync(scannerPath, 'utf8')
  if (!readOnlyScanner.includes("return [...selected, 'rls-audit.sql']")) {
    throw new Error('The mutation scanner must include the standalone rls-audit.sql file.')
  }

  for (const file of excluded) {
    const source = readFileSync(path.join(testDirectory, file), 'utf8')
    if (!/^-- LEGACY — DO NOT EXECUTE/m.test(source)) {
      throw new Error('Excluded legacy test is missing its hard-stop header: ' + file)
    }
  }
  for (const file of deferred) {
    const source = readFileSync(path.join(testDirectory, file), 'utf8')
    if (!/^-- DEFERRED — DO NOT EXECUTE/m.test(source)) {
      throw new Error('Deferred behavioral test is missing its hard-stop header: ' + file)
    }
  }

  const catalog = readFileSync(
    path.join(testDirectory, 'security-boundary-catalog.test.sql'),
    'utf8',
  )
  const requiredCatalogAssertions = [
    'business_media_one_published_primary_per_business',
    'browser roles cannot mutate business media',
    'public business media reads require publication',
    'business media image sync trigger calls the private SECURITY DEFINER helper',
    'authenticated clients cannot insert order_requests at table or column level',
    'anonymous clients cannot insert order_requests at table or column level',
    'the server-only service role retains the column INSERT grants required by the order Server Action',
    'every order insert runs the business-eligibility trigger before the row is written',
    'the order eligibility trigger uses SECURITY DEFINER and a fixed search_path',
    'authenticated users cannot invoke the trigger function as an RPC',
    'anonymous users cannot invoke the trigger function as an RPC',
    'service_role cannot invoke the trigger function as an RPC',
    'the database trigger always rejects an order without a customer profile',
    'authenticated order writes are bound to auth.uid() and anonymous requests are rejected',
    'order insertion requires a currently published business',
    'order insertion excludes all demo and QA business prefixes',
    'order insertion requires a linked owner with the merchant role',
    'order insertion requires the business online-order flag',
    'order insertion requires merchant_order_settings.orders_enabled',
    'order insertion rejects incomplete or non-positive deadline and delivery ETA settings',
    'order insertion respects active offline and suspension windows',
    'business, owner-role and order-settings rows are locked during eligibility validation',
    'new order state and privileged lifecycle fields are reset by the database',
    'order deadlines and delivery ETA are derived from the locked server settings',
    'anon has no MAINTAIN, TRUNCATE, TRIGGER, or REFERENCES on existing public tables',
    'authenticated has no MAINTAIN, TRUNCATE, TRIGGER, or REFERENCES on existing public tables',
    'service_role has no MAINTAIN, TRUNCATE, TRIGGER, or REFERENCES on existing public tables',
    'browser and service roles have no column-level REFERENCES on public tables',
    'postgres global table and sequence defaults grant no privileges to service_role or inherited roles',
    'postgres defaults grant no table privileges to browser roles or PUBLIC for public objects',
    'service_role receives DML only on future public tables',
    'postgres public sequence defaults grant no privileges to browser roles or PUBLIC',
    'service_role receives only USAGE, SELECT and UPDATE on future public sequences',
    'supabase_admin owns no public relations or functions',
  ]
  for (const requirement of requiredCatalogAssertions) {
    if (!catalog.includes(requirement))
      throw new Error('A required catalog regression assertion is missing: ' + requirement)
  }
  if (
    !/SELECT plan\(117\);/.test(catalog) ||
    !catalog.includes('SELECT * FROM finish();') ||
    !/ROLLBACK;\s*$/.test(catalog)
  ) {
    throw new Error(
      'The 115-assertion catalog-only regression suite has an unexpected plan or transaction ending.',
    )
  }

  const rpcBoundaryTests = readFileSync(
    path.join(testDirectory, 'security-definer-rpc-boundaries.test.sql'),
    'utf8',
  )
  if (
    !rpcBoundaryTests.includes('start_chat locks the eligible business row before creating a chat')
  ) {
    throw new Error(
      'The SECURITY DEFINER boundary suite must assert the start_chat business-row lock.',
    )
  }

  process.stdout.write(
    'Verified SQL test inventory: ' +
      actual.length +
      ' tests = ' +
      selected.length +
      ' read-only CI + ' +
      excluded.length +
      ' blocked legacy + ' +
      deferred.length +
      ' deferred behavioral. The isolated drill is separate and source-only; database tests remain NOT RUN.' +
      String.fromCharCode(10),
  )
} catch (error) {
  fail(error instanceof Error ? error.message : 'Unknown coverage validation error.')
}
