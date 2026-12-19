import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const workflowPath = path.resolve(here, '../../.github/workflows/quality.yml');
const BLOCKED_COMMAND =
  /\b(INSERT|UPDATE|DELETE|TRUNCATE|COPY|MERGE|CREATE|ALTER|DROP|GRANT|REVOKE|COMMENT|EXECUTE|CALL|DO|PREPARE|DEALLOCATE|DISCARD|COMMIT|VACUUM|REFRESH|REINDEX|CLUSTER|ANALYZE|LOAD|LOCK)\b/gi;
const SIDE_EFFECT_FUNCTION =
  /\b(nextval|setval|pg_notify|pg_cancel_backend|pg_terminate_backend|lo_import|lo_export|dblink_exec|dblink_send_query)\s*\(/gi;

function blankRange(output, source, start, end) {
  for (let index = start; index < end; index += 1) {
    if (source[index] !== '\n' && source[index] !== '\r') output[index] = ' ';
  }
}

function maskSqlCommentsAndLiterals(source) {
  const output = source.split('');
  let index = 0;

  while (index < source.length) {
    if (source.startsWith('--', index)) {
      const start = index;
      while (index < source.length && source[index] !== '\n') index += 1;
      blankRange(output, source, start, index);
      continue;
    }

    if (source.startsWith('/*', index)) {
      const start = index;
      let depth = 1;
      index += 2;
      while (index < source.length && depth > 0) {
        if (source.startsWith('/*', index)) {
          depth += 1;
          index += 2;
        } else if (source.startsWith('*/', index)) {
          depth -= 1;
          index += 2;
        } else {
          index += 1;
        }
      }
      if (depth !== 0) {
        return { sql: output.join(''), error: { index: start, message: 'unterminated block comment' } };
      }
      blankRange(output, source, start, index);
      continue;
    }

    if (source[index] === "'" || source[index] === '"') {
      const start = index;
      const quote = source[index];
      const escapeString =
        quote === "'" &&
        (source[index - 1] === 'E' || source[index - 1] === 'e') &&
        (index < 2 || !/[A-Za-z0-9_$]/.test(source[index - 2]));
      index += 1;
      let closed = false;

      while (index < source.length) {
        if (escapeString && source[index] === '\\') {
          index += Math.min(2, source.length - index);
          continue;
        }
        if (source[index] === quote) {
          if (source[index + 1] === quote) {
            index += 2;
            continue;
          }
          index += 1;
          closed = true;
          break;
        }
        index += 1;
      }

      if (!closed) {
        return { sql: output.join(''), error: { index: start, message: 'unterminated quoted literal or identifier' } };
      }
      blankRange(output, source, start, index);
      continue;
    }

    if (source[index] === '$' && (index === 0 || !/[A-Za-z0-9_$]/.test(source[index - 1]))) {
      const delimiter = source.slice(index).match(/^\$(?:[A-Za-z_][A-Za-z0-9_]*)?\$/)?.[0];
      if (delimiter) {
        const start = index;
        const closing = source.indexOf(delimiter, index + delimiter.length);
        if (closing < 0) {
          return { sql: output.join(''), error: { index: start, message: 'unterminated dollar-quoted literal' } };
        }
        index = closing + delimiter.length;
        blankRange(output, source, start, index);
        continue;
      }
    }

    index += 1;
  }

  return { sql: output.join(''), error: null };
}

function lineAt(source, index) {
  let line = 1;
  for (let cursor = 0; cursor < index; cursor += 1) {
    if (source[cursor] === '\n') line += 1;
  }
  return line;
}

/**
 * Detect mutation, DDL, permission, transaction, locking, and selected
 * side-effect commands outside SQL comments and literal values.
 * This is a conservative source guard, not a PostgreSQL parser or proof that
 * arbitrary SELECT functions are side-effect free.
 */
export function scanSqlForMutations(source) {
  const { sql, error } = maskSqlCommentsAndLiterals(source);
  if (error) {
    return [{ line: lineAt(source, error.index), statement: error.message }];
  }

  const violations = [];
  for (const match of sql.matchAll(BLOCKED_COMMAND)) {
    violations.push({
      line: lineAt(sql, match.index),
      statement: match[1].toUpperCase(),
    });
  }

  for (const match of sql.matchAll(/\bSELECT\b(?:(?!;)[\s\S])*?\bINTO\b/gi)) {
    violations.push({
      line: lineAt(sql, match.index),
      statement: 'SELECT INTO',
    });
  }

  for (const match of sql.matchAll(/\bFOR\s+(?:KEY\s+)?SHARE\b/gi)) {
    violations.push({
      line: lineAt(sql, match.index),
      statement: 'row lock',
    });
  }

  for (const match of sql.matchAll(SIDE_EFFECT_FUNCTION)) {
    violations.push({
      line: lineAt(sql, match.index),
      statement: match[1].toUpperCase() + '() side-effect function',
    });
  }

  for (const [index, line] of sql.split(/\r?\n/).entries()) {
    if (/^\s*\\\S+/.test(line)) {
      violations.push({ line: index + 1, statement: 'psql meta-command' });
    }
  }

  return violations;
}

function main() {
  const workflow = readFileSync(workflowPath, 'utf8');
  const commandLine = workflow
    .split(/\r?\n/)
    .find((line) => line.includes('run: supabase test db '));

  if (!commandLine) {
    throw new Error('Could not find the RLS/pgTAP command in quality.yml');
  }

  const command = commandLine.slice(commandLine.indexOf('run: supabase test db ') + 'run: supabase test db '.length);
  const fileNames = [...command.split('--db-url')[0].matchAll(/supabase\/tests\/([A-Za-z0-9._-]+\.sql)/g)]
    .map((match) => match[1]);

  if (workflow.includes('psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f supabase/tests/rls-audit.sql')) {
    fileNames.push('rls-audit.sql');
  }

  if (fileNames.length === 0) {
    throw new Error('The RLS/pgTAP command contains no SQL test files');
  }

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

    for (const item of scanSqlForMutations(source)) {
      violations.push({ file, ...item });
    }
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
      `Verified ${fileNames.length} RLS/pgTAP files contain no detected SQL mutation, DDL, privilege, transaction, lock, or psql meta-commands.\n`,
    );
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main();
}
 && (index === 0 || !/[A-Za-z0-9_$]/.test(source[index - 1]))) {
      const delimiter = source.slice(index).match(/^\$(?:[A-Za-z_][A-Za-z0-9_]*)?\$/)?.[0];
      if (delimiter) {
        const start = index;
        const closing = source.indexOf(delimiter, index + delimiter.length);
        if (closing < 0) {
          return { sql: output.join(''), error: { index: start, message: 'unterminated dollar-quoted literal' } };
        }
        index = closing + delimiter.length;
        blankRange(output, source, start, index);
        continue;
      }
    }

    index += 1;
  }

  return { sql: output.join(''), error: null };
}

function lineAt(source, index) {
  let line = 1;
  for (let cursor = 0; cursor < index; cursor += 1) {
    if (source[cursor] === '\n') line += 1;
  }
  return line;
}

/**
 * Detect mutation, DDL, permission, transaction, locking, and selected
 * side-effect commands outside SQL comments and literal values.
 * This is a conservative source guard, not a PostgreSQL parser or proof that
 * arbitrary SELECT functions are side-effect free.
 */
export function scanSqlForMutations(source) {
  const { sql, error } = maskSqlCommentsAndLiterals(source);
  if (error) {
    return [{ line: lineAt(source, error.index), statement: error.message }];
  }

  const violations = [];
  for (const match of sql.matchAll(BLOCKED_COMMAND)) {
    violations.push({
      line: lineAt(sql, match.index),
      statement: match[1].toUpperCase(),
    });
  }

  for (const match of sql.matchAll(/\bSELECT\b(?:(?!;)[\s\S])*?\bINTO\b/gi)) {
    violations.push({
      line: lineAt(sql, match.index),
      statement: 'SELECT INTO',
    });
  }

  for (const match of sql.matchAll(/\bFOR\s+(?:KEY\s+)?SHARE\b/gi)) {
    violations.push({
      line: lineAt(sql, match.index),
      statement: 'row lock',
    });
  }

  for (const match of sql.matchAll(SIDE_EFFECT_FUNCTION)) {
    violations.push({
      line: lineAt(sql, match.index),
      statement: match[1].toUpperCase() + '() side-effect function',
    });
  }

  for (const [index, line] of sql.split(/\r?\n/).entries()) {
    if (/^\s*\\\S+/.test(line)) {
      violations.push({ line: index + 1, statement: 'psql meta-command' });
    }
  }

  return violations;
}

function main() {
  const workflow = readFileSync(workflowPath, 'utf8');
  const commandLine = workflow
    .split(/\r?\n/)
    .find((line) => line.includes('run: supabase test db '));

  if (!commandLine) {
    throw new Error('Could not find the RLS/pgTAP command in quality.yml');
  }

  const command = commandLine.slice(commandLine.indexOf('run: supabase test db ') + 'run: supabase test db '.length);
  const fileNames = [...command.split('--db-url')[0].matchAll(/supabase\/tests\/([A-Za-z0-9._-]+\.sql)/g)]
    .map((match) => match[1]);

  if (workflow.includes('psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f supabase/tests/rls-audit.sql')) {
    fileNames.push('rls-audit.sql');
  }

  if (fileNames.length === 0) {
    throw new Error('The RLS/pgTAP command contains no SQL test files');
  }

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

    for (const item of scanSqlForMutations(source)) {
      violations.push({ file, ...item });
    }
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
      `Verified ${fileNames.length} RLS/pgTAP files contain no detected SQL mutation, DDL, privilege, transaction, lock, or psql meta-commands.\n`,
    );
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main();
}
