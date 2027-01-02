import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const matrixPath = path.resolve(
  here,
  '../../docs/operations/RLS_TEST_COVERAGE_MATRIX_2026-12-19.md',
)
const BLOCKED_COMMAND =
  /\b(INSERT|UPDATE|DELETE|TRUNCATE|COPY|MERGE|CREATE|ALTER|DROP|GRANT|REVOKE|COMMENT|EXECUTE|CALL|DO|PREPARE|DEALLOCATE|DISCARD|COMMIT|VACUUM|REFRESH|REINDEX|CLUSTER|ANALYZE|LOAD|LOCK)\b/gi
const SIDE_EFFECT_FUNCTION =
  /\b(nextval|setval|pg_notify|pg_cancel_backend|pg_terminate_backend|lo_import|lo_export|dblink_exec|dblink_send_query)\s*\(/gi

function blankRange(output, source, start, end) {
  for (let index = start; index < end; index += 1) {
    if (source[index] !== '\n' && source[index] !== '\r') output[index] = ' '
  }
}

function maskSqlCommentsAndLiterals(source) {
  const output = source.split('')
  let index = 0

  while (index < source.length) {
    if (source.startsWith('--', index)) {
      const start = index
      while (index < source.length && source[index] !== '\n') index += 1
      blankRange(output, source, start, index)
      continue
    }

    if (source.startsWith('/*', index)) {
      const start = index
      let depth = 1
      index += 2
      while (index < source.length && depth > 0) {
        if (source.startsWith('/*', index)) {
          depth += 1
          index += 2
        } else if (source.startsWith('*/', index)) {
          depth -= 1
          index += 2
        } else {
          index += 1
        }
      }
      if (depth !== 0) {
        return {
          sql: output.join(''),
          error: { index: start, message: 'unterminated block comment' },
        }
      }
      blankRange(output, source, start, index)
      continue
    }

    if (source[index] === "'" || source[index] === '"') {
      const start = index
      const quote = source[index]
      const escapeString =
        quote === "'" &&
        (source[index - 1] === 'E' || source[index - 1] === 'e') &&
        (index < 2 || !/[A-Za-z0-9_$]/.test(source[index - 2]))
      index += 1
      let closed = false

      while (index < source.length) {
        if (escapeString && source[index] === '\\') {
          index += Math.min(2, source.length - index)
          continue
        }
        if (source[index] === quote) {
          if (source[index + 1] === quote) {
            index += 2
            continue
          }
          index += 1
          closed = true
          break
        }
        index += 1
      }

      if (!closed) {
        return {
          sql: output.join(''),
          error: { index: start, message: 'unterminated quoted literal or identifier' },
        }
      }
      blankRange(output, source, start, index)
      continue
    }

    if (source[index] === '$' && (index === 0 || !/[A-Za-z0-9_$]/.test(source[index - 1]))) {
      const delimiter = source.slice(index).match(/^\$(?:[A-Za-z_][A-Za-z0-9_]*)?\$/)?.[0]
      if (delimiter) {
        const start = index
        const closing = source.indexOf(delimiter, index + delimiter.length)
        if (closing < 0) {
          return {
            sql: output.join(''),
            error: { index: start, message: 'unterminated dollar-quoted literal' },
          }
        }
        index = closing + delimiter.length
        blankRange(output, source, start, index)
        continue
      }
    }

    index += 1
  }

  return { sql: output.join(''), error: null }
}

function lineAt(source, index) {
  let line = 1
  for (let cursor = 0; cursor < index; cursor += 1) {
    if (source[cursor] === '\n') line += 1
  }
  return line
}

/**
 * Detect mutation, DDL, permission, transaction, locking, and selected
 * side-effect commands outside SQL comments and literal values.
 * This is a conservative source guard, not a PostgreSQL parser or proof that
 * arbitrary SELECT functions are side-effect free.
 */
const DUPLICATE_POLICY_PREDICATE =
  /\b(qual|with_check)\s+ILIKE\s+'((?:[^']|'')*)'\s+AND\s+\1\s+ILIKE\s+'((?:[^']|'')*)'/gi

export function scanDuplicatePolicyCatalogPredicates(source) {
  const findings = []
  for (const match of source.matchAll(DUPLICATE_POLICY_PREDICATE)) {
    if (match[2].trim().toLowerCase() !== match[3].trim().toLowerCase()) continue
    findings.push({
      line: lineAt(source, match.index),
      statement: `duplicate ${match[1].toLowerCase()} ILIKE predicate: ${match[2]}`,
    })
  }
  return findings
}

export function scanSqlForMutations(source) {
  const { sql, error } = maskSqlCommentsAndLiterals(source)
  if (error) {
    return [{ line: lineAt(source, error.index), statement: error.message }]
  }

  const violations = []
  for (const match of sql.matchAll(BLOCKED_COMMAND)) {
    violations.push({
      line: lineAt(sql, match.index),
      statement: match[1].toUpperCase(),
    })
  }

  for (const match of sql.matchAll(/\bSELECT\b(?:(?!;)[\s\S])*?\bINTO\b/gi)) {
    violations.push({
      line: lineAt(sql, match.index),
      statement: 'SELECT INTO',
    })
  }

  for (const match of sql.matchAll(/\bFOR\s+(?:KEY\s+)?SHARE\b/gi)) {
    violations.push({
      line: lineAt(sql, match.index),
      statement: 'row lock',
    })
  }

  for (const match of sql.matchAll(SIDE_EFFECT_FUNCTION)) {
    violations.push({
      line: lineAt(sql, match.index),
      statement: match[1].toUpperCase() + '() side-effect function',
    })
  }

  for (const [index, line] of sql.split(/\r?\n/).entries()) {
    if (/^\s*\\\S+/.test(line)) {
      violations.push({ line: index + 1, statement: 'psql meta-command' })
    }
  }

  return violations
}

export function getReadOnlyTestInventory(markdown) {
  const heading = '## Selected read-only pgTAP files'
  const start = markdown.indexOf(heading)
  if (start < 0)
    throw new Error('The selected read-only SQL test section is missing from the coverage matrix.')
  const contentStart = markdown.indexOf(String.fromCharCode(10), start) + 1
  const next = markdown.indexOf(String.fromCharCode(10) + '## ', contentStart)
  const section = markdown.slice(contentStart, next < 0 ? undefined : next)
  const selected = [...section.matchAll(/`([A-Za-z0-9._-]+\.test\.sql)`/g)].map((match) => match[1])
  if (selected.length !== 27 || new Set(selected).size !== selected.length) {
    throw new Error('The coverage matrix must contain exactly 27 unique read-only pgTAP tests.')
  }
  return [...selected, 'rls-audit.sql']
}

function main() {
  const matrix = readFileSync(matrixPath, 'utf8')
  const fileNames = getReadOnlyTestInventory(matrix)
  const violations = []

  for (const file of fileNames) {
    const fullPath = path.resolve(here, '../supabase/tests', file)
    let source
    try {
      source = readFileSync(fullPath, 'utf8')
    } catch {
      violations.push({ file, line: 0, statement: 'listed read-only SQL file does not exist' })
      continue
    }

    for (const item of scanSqlForMutations(source)) {
      violations.push({ file, ...item })
    }
    if (file === 'security-boundary-catalog.test.sql') {
      for (const item of scanDuplicatePolicyCatalogPredicates(source)) {
        violations.push({ file, ...item })
      }
    }
  }

  if (violations.length > 0) {
    for (const item of violations) {
      process.stderr.write(
        `RLS test safety violation: ${item.file}:${item.line}: ${item.statement}` +
          String.fromCharCode(10),
      )
    }
    process.exitCode = 1
  } else {
    process.stdout.write(
      'Verified ' +
        fileNames.length +
        ' SQL files from the read-only coverage matrix and rls-audit.sql contain no detected mutation, DDL, privilege, transaction, lock, or psql meta-commands.' +
        String.fromCharCode(10),
    )
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main()
}
