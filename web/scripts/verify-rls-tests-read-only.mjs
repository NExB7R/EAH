import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const workflowPath = path.resolve(here, '../../.github/workflows/quality.yml');
const workflow = readFileSync(workflowPath, 'utf8');
const commandLine = workflow.split(/\r?\n/).find((line) => line.includes('run: supabase test db '));

if (!commandLine) {
  throw new Error('Could not find the RLS/pgTAP command in quality.yml');
}

const command = commandLine.slice(commandLine.indexOf('run: supabase test db ') + 'run: supabase test db '.length);
const fileNames = [...command.split('--db-url')[0].matchAll(/supabase\/tests\/([A-Za-z0-9._-]+\.sql)/g)]
  .map((match) => match[1]);

if (fileNames.length === 0) {
  throw new Error('The RLS/pgTAP command contains no SQL test files');
}

const forbidden = /^\s*(?:INSERT\s+INTO\b|UPDATE\s+(?:ONLY\s+)?(?:public|auth|storage|private)\.|DELETE\s+FROM\b|TRUNCATE\b|COPY\s+\S+|MERGE\s+INTO\b|CREATE\s+(?:TEMP|TEMPORARY)\b|ALTER\s+TABLE\b|DROP\s+TABLE\b|GRANT\b|REVOKE\b|EXECUTE\s+(?:IMMEDIATE|FORMAT)\b)/i;
const violations = [];

for (const file of fileNames) {
  const fullPath = path.resolve(here, '../supabase/tests', file);
  let source;
  try {
    source = readFileSync(fullPath, 'utf8');
  } catch {
    violations.push({ file, line: 0, statement: 'listed test file does not exist' });
    continue;
  }

  const withoutComments = source
    .replace(/--[^\n]*/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '');
  const lines = withoutComments.split(/\r?\n/);
  lines.forEach((line, index) => {
    if (forbidden.test(line)) {
      violations.push({ file, line: index + 1, statement: line.trim().slice(0, 160) });
    }
  });
}

if (violations.length > 0) {
  for (const item of violations) {
    process.stderr.write(
      `RLS test safety violation: ${item.file}:${item.line}: ${item.statement}\n`,
    );
  }
  process.exitCode = 1;
} else {
  process.stdout.write(
    `Verified ${fileNames.length} RLS/pgTAP files contain no application-row writes, fixture creation, or schema/permission mutations.\n`,
  );
}
