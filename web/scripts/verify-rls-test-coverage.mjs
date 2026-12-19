import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const repositoryRoot = path.resolve(scriptDirectory, '../..');
const testDirectory = path.join(repositoryRoot, 'web/supabase/tests');
const workflowPath = path.join(repositoryRoot, '.github/workflows/quality.yml');
const matrixPath = path.join(
  repositoryRoot,
  'docs/operations/RLS_TEST_COVERAGE_MATRIX_2026-12-19.md',
);
const scannerPath = path.join(scriptDirectory, 'verify-rls-tests-read-only.mjs');

function fail(message) {
  process.stderr.write('RLS test coverage guard: ' + message + '\n');
  process.exitCode = 1;
}

function readSection(markdown, heading) {
  const start = markdown.indexOf(heading);
  if (start < 0) throw new Error('Missing coverage matrix section: ' + heading);
  const contentStart = markdown.indexOf('\n', start) + 1;
  const next = markdown.indexOf('\n## ', contentStart);
  return markdown.slice(contentStart, next < 0 ? undefined : next);
}

function extractTestFiles(section) {
  return [...section.matchAll(/`([A-Za-z0-9._-]+\.test\.sql)`/g)]
    .map((match) => match[1]);
}

function assertUnique(name, files) {
  if (new Set(files).size !== files.length) {
    throw new Error(name + ' contains duplicate SQL test filenames.');
  }
}

try {
  const workflow = readFileSync(workflowPath, 'utf8');
  const matrix = readFileSync(matrixPath, 'utf8');
  const scanner = readFileSync(scannerPath, 'utf8');

  const selected = extractTestFiles(
    readSection(matrix, '## Selected read-only pgTAP files'),
  );
  const excluded = extractTestFiles(
    readSection(matrix, '## Excluded legacy tests'),
  );
  const deferred = extractTestFiles(
    readSection(matrix, '## Deferred behavioral RPC test'),
  );

  assertUnique('Selected tests', selected);
  assertUnique('Excluded tests', excluded);
  assertUnique('Deferred tests', deferred);

  const allClassified = [...selected, ...excluded, ...deferred];
  assertUnique('Coverage matrix', allClassified);

  const actual = readdirSync(testDirectory)
    .filter((name) => name.endsWith('.test.sql'))
    .sort();
  const classified = [...allClassified].sort();
  if (JSON.stringify(actual) !== JSON.stringify(classified)) {
    throw new Error(
      'Coverage matrix does not partition the repository SQL tests. ' +
      'Unclassified: ' + actual.filter((name) => !classified.includes(name)).join(', ') +
      '; missing from tree: ' + classified.filter((name) => !actual.includes(name)).join(', '),
    );
  }

  const runLine = workflow.split(/\r?\n/).find((line) => line.includes('run: supabase test db '));
  if (!runLine) throw new Error('The workflow pgTAP command is missing.');
  const command = runLine.slice(runLine.indexOf('run: supabase test db ') + 'run: supabase test db '.length);
  const workflowTests = [...command.matchAll(/supabase\/tests\/([A-Za-z0-9._-]+\.test\.sql)/g)]
    .map((match) => match[1]);
  if (JSON.stringify(workflowTests) !== JSON.stringify(selected)) {
    throw new Error('The workflow pgTAP command does not exactly match the selected read-only matrix.');
  }

  if (!workflow.includes('psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f supabase/tests/rls-audit.sql')) {
    throw new Error('The standalone read-only RLS audit is missing from the workflow.');
  }
  if (!scanner.includes("fileNames.push('rls-audit.sql')")) {
    throw new Error('The read-only mutation scanner does not include rls-audit.sql.');
  }

  for (const file of excluded) {
    const source = readFileSync(path.join(testDirectory, file), 'utf8');
    if (!/^-- LEGACY — DO NOT EXECUTE/m.test(source)) {
      throw new Error('Excluded legacy test is missing its hard-stop header: ' + file);
    }
  }

  for (const file of deferred) {
    const source = readFileSync(path.join(testDirectory, file), 'utf8');
    if (!/^-- DEFERRED — DO NOT EXECUTE/m.test(source)) {
      throw new Error('Deferred behavioral test is missing its hard-stop header: ' + file);
    }
  }

  const catalog = readFileSync(path.join(testDirectory, 'security-boundary-catalog.test.sql'), 'utf8');
  if (!/SELECT plan\(83\);/.test(catalog) || !catalog.includes('SELECT * FROM finish();') || !/ROLLBACK;\s*$/.test(catalog)) {
    throw new Error('The 83-assertion catalog-only regression suite has an unexpected plan or transaction ending.');
  }

  process.stdout.write(
    'Verified SQL test inventory: ' + actual.length + ' tests = ' +
    selected.length + ' read-only CI + ' + excluded.length +
    ' blocked legacy + ' + deferred.length + ' deferred behavioral; ' +
    'rls-audit.sql is included in the 27-file mutation scan.\n',
  );
} catch (error) {
  fail(error instanceof Error ? error.message : 'Unknown coverage validation error.');
}
