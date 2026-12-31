import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url))
const webDirectory = path.resolve(scriptDirectory, '..')
const allowedAuditWriter = path.join(webDirectory, 'lib/logging/audit.ts')

const requiredLifecycleFiles = [
  'app/admin/studio/actions.ts',
  'app/admin/settings/actions.ts',
  'app/admin/reports/actions.ts',
  'app/admin/notifications/actions.ts',
  'app/admin/featured/actions.ts',
  'app/admin/subscriptions/actions.ts',
]

function collectSourceFiles(directory) {
  const files = []
  for (const entry of readdirSync(directory)) {
    if (['node_modules', '.next', 'coverage', 'dist'].includes(entry)) continue
    const absolute = path.join(directory, entry)
    const stat = statSync(absolute)
    if (stat.isDirectory()) {
      files.push(...collectSourceFiles(absolute))
    } else if (stat.isFile() && /\.(?:ts|tsx)$/.test(entry)) {
      files.push(absolute)
    }
  }
  return files
}

export function findDirectAuditWrites() {
  const expression = /\.from\(\s*(['"`])audit_logs\1\s*\)\s*\.insert\s*\(/g
  const roots = ['app', 'lib'].map((part) => path.join(webDirectory, part))
  const violations = []

  for (const root of roots) {
    for (const file of collectSourceFiles(root)) {
      const source = readFileSync(file, 'utf8')
      if (file === allowedAuditWriter) continue
      for (const match of source.matchAll(expression)) {
        const before = source.slice(0, match.index ?? 0)
        const line = before.split('\n').length
        violations.push({
          file: path.relative(webDirectory, file),
          line,
        })
      }
    }
  }
  return violations
}

export function findMissingLifecycleCoverage() {
  const missing = []
  for (const relativePath of requiredLifecycleFiles) {
    const file = path.join(webDirectory, relativePath)
    let source
    try {
      source = readFileSync(file, 'utf8')
    } catch {
      missing.push({ file: relativePath, reason: 'file_missing' })
      continue
    }
    if (!source.includes("from '@/lib/logging/audit'")) {
      missing.push({ file: relativePath, reason: 'shared_audit_helper_missing' })
    }
    for (const phase of ['requested', 'succeeded', 'failed']) {
      if (!source.includes(`'${phase}'`)) {
        missing.push({ file: relativePath, reason: `phase_missing:${phase}` })
      }
    }
  }
  return missing
}

export function verifyAuditWriteBoundaries() {
  const directWrites = findDirectAuditWrites()
  const missingLifecycle = findMissingLifecycleCoverage()
  const writer = readFileSync(allowedAuditWriter, 'utf8')
  const requiredWriterContracts = [
    'sanitizeLogMetadata(input.metadata)',
    'sanitizeLogMetadata(input.beforeData)',
    'sanitizeLogMetadata(input.afterData)',
    'export async function logAuditPhase',
    'return !error',
  ]
  const missingContracts = requiredWriterContracts.filter((contract) => !writer.includes(contract))

  return {
    ok: directWrites.length === 0 && missingLifecycle.length === 0 && missingContracts.length === 0,
    directWrites,
    missingLifecycle,
    missingContracts,
  }
}

if (process.argv[1] && import.meta.url === new URL('file://' + process.argv[1]).href) {
  const result = verifyAuditWriteBoundaries()
  if (!result.ok) {
    process.stderr.write(JSON.stringify(result, null, 2) + '\n')
    process.exitCode = 1
  } else {
    process.stdout.write(
      'Audit write boundary verified: one centralized persistence writer; six privileged action modules use requested/succeeded/failed lifecycle phases.\n',
    )
  }
}
