import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url))
const repositoryRoot = path.resolve(scriptDirectory, '../..')
const testDirectory = path.join(repositoryRoot, 'web/supabase/tests')
const workflowPath = path.join(repositoryRoot, '.github/workflows/quality.yml')
const matrixPath = path.join(
  repositoryRoot,
  'docs/operations/RLS_TEST_COVERAGE_MATRIX_2026-12-19.md',
)
const scannerPath = path.join(scriptDirectory, 'verify-rls-tests-read-only.mjs')

function fail(message) {
  process.stderr.write('RLS test coverage guard: ' + message + '\n')
  process.exitCode = 1
}

function readSection(markdown, heading) {
  const start = markdown.indexOf(heading)
  if (start < 0) throw new Error('Missing coverage matrix section: ' + heading)
  const contentStart = markdown.indexOf('\n', start) + 1
  const next = markdown.indexOf('\n## ', contentStart)
  return markdown.slice(contentStart, next < 0 ? undefined : next)
}

function extractTestFiles(section) {
  return [...section.matchAll(/`([A-Za-z0-9._-]+\.test\.sql)`/g)].map((match) => match[1])
}

function assertUnique(name, files) {
  if (new Set(files).size !== files.length) {
    throw new Error(name + ' contains duplicate SQL test filenames.')
  }
}

try {
  const workflow = readFileSync(workflowPath, 'utf8')
  const matrix = readFileSync(matrixPath, 'utf8')
  const scanner = readFileSync(scannerPath, 'utf8')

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
      'Coverage matrix does not partition the repository SQL tests. ' +
        'Unclassified: ' +
        actual.filter((name) => !classified.includes(name)).join(', ') +
        '; missing from tree: ' +
        classified.filter((name) => !actual.includes(name)).join(', '),
    )
  }

  const runLine = workflow.split(/\r?\n/).find((line) => line.includes('run: supabase test db '))
  if (!runLine) throw new Error('The workflow pgTAP command is missing.')
  const command = runLine.slice(
    runLine.indexOf('run: supabase test db ') + 'run: supabase test db '.length,
  )
  const workflowTests = [...command.matchAll(/supabase\/tests\/([A-Za-z0-9._-]+\.test\.sql)/g)].map(
    (match) => match[1],
  )
  if (JSON.stringify(workflowTests) !== JSON.stringify(selected)) {
    throw new Error(
      'The workflow pgTAP command does not exactly match the selected read-only matrix.',
    )
  }

  const dispatchInputs = [
    'confirm_qa_schema_changes',
    'confirm_qa_backup_restore',
    'confirm_qa_schema_baseline',
    'confirm_qa_owner_approval',
  ]
  const workflowLines = workflow.split(/\r?\n/)
  for (const input of dispatchInputs) {
    const inputLine = workflowLines.indexOf('      ' + input + ':')
    if (inputLine < 0) {
      throw new Error('The manual QA dispatch acknowledgement is missing: ' + input)
    }
    const inputBlock = workflowLines.slice(inputLine, inputLine + 5).join('\n')
    if (
      !inputBlock.includes('required: true') ||
      !inputBlock.includes('type: boolean') ||
      !inputBlock.includes('default: false')
    ) {
      throw new Error(
        'The manual QA dispatch acknowledgement must be required, boolean, and default false: ' +
          input,
      )
    }
  }

  const rlsJob =
    workflow.split('  rls-tests:')[1]?.split('  database-tests-not-configured:')[0] ?? ''
  if (
    !rlsJob.includes("github.event_name == 'workflow_dispatch'") ||
    !rlsJob.includes("github.ref == 'refs/heads/develop'") ||
    rlsJob.includes("github.event_name == 'push'") ||
    !rlsJob.includes('environment:') ||
    !rlsJob.includes('name: eah-qa-ddl')
  ) {
    throw new Error(
      'The RLS DDL job must be manual-only on develop and use the eah-qa-ddl environment.',
    )
  }
  for (const input of dispatchInputs) {
    if (!rlsJob.includes('inputs.' + input + ' == true')) {
      throw new Error('The RLS DDL job is missing its explicit confirmation gate: ' + input)
    }
  }
  if (!rlsJob.includes("vars.EAH_RLS_TESTS_ENABLED == 'true'")) {
    throw new Error('The RLS DDL job is missing its repository-level disabled-by-default gate.')
  }

  const noRunJob = workflow.split('  database-tests-not-configured:')[1] ?? ''
  if (
    !noRunJob.includes("github.event_name == 'push'") ||
    !noRunJob.includes("github.event_name == 'workflow_dispatch'")
  ) {
    throw new Error(
      'The workflow must explicitly record the NOT RUN status for ordinary main pushes and manual runs without all approvals.',
    )
  }

  if (
    !workflow.includes('psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f supabase/tests/rls-audit.sql')
  ) {
    throw new Error('The standalone read-only RLS audit is missing from the workflow.')
  }
  if (!scanner.includes("fileNames.push('rls-audit.sql')")) {
    throw new Error('The read-only mutation scanner does not include rls-audit.sql.')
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
    if (!catalog.includes(requirement)) {
      throw new Error('A required catalog regression assertion is missing: ' + requirement)
    }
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

  if (
    !/SELECT plan\(117\);/.test(catalog) ||
    !catalog.includes('SELECT * FROM finish();') ||
    !/ROLLBACK;\s*$/.test(catalog)
  ) {
    throw new Error(
      'The 117-assertion catalog-only regression suite has an unexpected plan, order/media/ACL assertions, or transaction ending.',
    )
  }

  const orderMigration =
    'web/supabase/migrations/20261222160000_restrict_order_requests_to_validated_server_writes.sql'
  const chatLockMigration =
    'web/supabase/migrations/20261224120000_lock_business_parent_during_chat_creation.sql'
  const orderMigrationFile = path.join(repositoryRoot, orderMigration)
  const schemaBaselinePath = path.join(repositoryRoot, 'web/supabase/qa-baseline/manifest.json')
  const migrationRunnerPath = path.join(scriptDirectory, 'verify-qa-schema-baseline.mjs')

  try {
    readFileSync(orderMigrationFile, 'utf8')
  } catch {
    throw new Error('The validated server-only order migration is missing from the repository.')
  }

  const chatLockMigrationFile = path.join(repositoryRoot, chatLockMigration)
  let chatLockSource
  try {
    chatLockSource = readFileSync(chatLockMigrationFile, 'utf8')
  } catch {
    throw new Error('The chat parent-row lock migration is missing from the repository.')
  }
  if (!chatLockSource.includes('v_locked_business_id') || !chatLockSource.includes('FOR SHARE')) {
    throw new Error('The chat parent-row lock migration must lock the eligible business row.')
  }

  const migrationRunner = readFileSync(migrationRunnerPath, 'utf8')
  if (
    !migrationRunner.includes('migrations: manifest.migration_files') ||
    !migrationRunner.includes("process.argv.includes('--apply-migrations')") ||
    !migrationRunner.includes(chatLockMigration) ||
    !migrationRunner.includes('export function applyQaSchema') ||
    !migrationRunner.includes("process.argv.includes('--apply-schema')")
  ) {
    throw new Error(
      'The QA runner must apply the verified schema file and only the pinned manifest migration inventory.',
    )
  }

  const schemaStep = workflow.indexOf('Apply canonical QA schema from the verified manifest')
  const schemaCommand = workflow.indexOf(
    'node scripts/verify-qa-schema-baseline.mjs --apply-schema',
  )
  const migrationStep = workflow.indexOf('Apply pinned QA migrations from the verified manifest')
  const migrationCommand = workflow.indexOf(
    'node scripts/verify-qa-schema-baseline.mjs --apply-migrations',
  )
  const pgtapStep = workflow.indexOf('Enable pgTAP on test database')
  const verifierStep = workflow.indexOf('node scripts/verify-qa-schema-baseline.mjs')

  if (
    verifierStep < 0 ||
    schemaStep <= verifierStep ||
    schemaCommand <= schemaStep ||
    migrationStep <= schemaCommand ||
    migrationCommand <= migrationStep ||
    pgtapStep <= migrationCommand
  ) {
    throw new Error(
      'The QA workflow must verify first, apply schema, apply pinned migrations, then enable pgTAP.',
    )
  }

  const schemaBaseline = JSON.parse(readFileSync(schemaBaselinePath, 'utf8'))
  if (schemaBaseline.status === 'VERIFIED') {
    const requiredMigrations = [orderMigration, chatLockMigration]
    if (
      !Array.isArray(schemaBaseline.migration_files) ||
      requiredMigrations.some(
        (requiredPath) =>
          !schemaBaseline.migration_files.some((migration) => migration.path === requiredPath),
      )
    ) {
      throw new Error(
        'A required order/chat security migration is missing from the verified QA baseline inventory.',
      )
    }
  } else if (schemaBaseline.status !== 'NOT_READY') {
    throw new Error(
      'The QA schema baseline must remain NOT_READY until its evidence is independently verified.',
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
      ' deferred behavioral; ' +
      'rls-audit.sql is included in the 27-file mutation scan.\n',
  )
} catch (error) {
  fail(error instanceof Error ? error.message : 'Unknown coverage validation error.')
}
