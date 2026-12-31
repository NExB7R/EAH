import { readFileSync, readdirSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { describe, expect, it } from 'vitest'

const WEB_ROOT = join(__dirname, '../..')
const APPROVED_AUDIT_WRITERS = [
  'lib/audit/user-event.ts',
  'lib/logging/audit.ts',
]

function collectSourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const absolute = join(directory, entry.name)
    if (entry.isDirectory()) return collectSourceFiles(absolute)
    if (!entry.isFile() || !/\\.tsx?$/.test(entry.name) || /\\.test\\.tsx?$/.test(entry.name)) {
      return []
    }
    return [absolute]
  })
}

describe('application audit write boundary', () => {
  it('keeps direct audit_logs inserts inside the approved sanitized helpers', () => {
    const directWriters = collectSourceFiles(join(WEB_ROOT, 'app', 'admin'))
      .concat(collectSourceFiles(join(WEB_ROOT, 'app', 'merchant')))
      .concat(collectSourceFiles(join(WEB_ROOT, 'app', 'api')))
      .concat(collectSourceFiles(join(WEB_ROOT, 'lib')))
      .filter((file) => /\\.from\\(\\s*(['"])audit_logs\\1\\s*\\)\\s*\\.insert\\s*\\(/.test(readFileSync(file, 'utf8')))
      .map((file) => relative(WEB_ROOT, file).split(sep).join('/'))
      .sort()

    expect(directWriters).toEqual(APPROVED_AUDIT_WRITERS)
  })
})
