import test from 'node:test'
import assert from 'node:assert/strict'
import { chmodSync, mkdtempSync, mkdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs'
import { delimiter, join } from 'node:path'
import { tmpdir } from 'node:os'
import { createPrelaunchBackup, getProjectRefFromDatabaseUrl } from './backup-prelaunch.mjs'

const projectRef = 'npmpiivmdksdirrumbmt'
const databaseUrl = 'postgresql://postgres:secret@db.' + projectRef + '.supabase.co:5432/postgres'

test('recognizes EAH direct and session-pooler database URLs', () => {
  assert.equal(getProjectRefFromDatabaseUrl(databaseUrl), projectRef)
  assert.equal(
    getProjectRefFromDatabaseUrl('postgresql://postgres.' + projectRef + ':secret@aws-0-eu-central-1.pooler.supabase.com:5432/postgres'),
    projectRef,
  )
  assert.throws(() => getProjectRefFromDatabaseUrl('postgresql://postgres:secret@db.example.com:5432/postgres'), /Could not identify/)
  assert.throws(() => getProjectRefFromDatabaseUrl('https://example.com'), /postgres or postgresql/)
})

test('creates a private non-overwriting backup and hashes all SQL files', async () => {
  const root = mkdtempSync(join(tmpdir(), 'eah-prelaunch-backup-test-'))
  chmodSync(root, 0o755)
  const bin = join(root, 'bin')
  const outputDirectory = join(root, 'private-backup')
  mkdirSync(bin, { mode: 0o700 })
  const fakeCli = join(bin, 'supabase')
  writeFileSync(fakeCli, [
    '#!/bin/sh',
    'output=""',
    'previous=""',
    'for argument in "$@"; do',
    '  if [ "$previous" = "-f" ]; then output="$argument"; fi',
    '  previous="$argument"',
    'done',
    'if [ -z "$output" ]; then exit 2; fi',
    "printf '%s\\n' 'test dump content' > \"$output\"",
    'chmod 0644 "$output"',
    'exit 0',
    '',
  ].join('\n'), { mode: 0o700 })
  chmodSync(fakeCli, 0o700)

  const originalPath = process.env.PATH
  process.env.PATH = bin + delimiter + (originalPath ?? '')
  try {
    const result = await createPrelaunchBackup({ databaseUrl, outputDirectory })
    assert.equal(result.projectRef, projectRef)
    assert.equal(statSync(root).mode & 0o777, 0o700)
    assert.equal(statSync(outputDirectory).mode & 0o777, 0o700)
    assert.deepEqual(result.files.map((file) => file.name), ['roles.sql', 'schema.sql', 'data.sql'])

    for (const file of result.files) {
      const filePath = join(outputDirectory, file.name)
      assert.equal(statSync(filePath).mode & 0o777, 0o600)
      assert.ok(file.bytes > 0)
      assert.match(file.sha256, /^[a-f0-9]{64}$/)
    }

    const manifest = JSON.parse(readFileSync(result.manifestPath, 'utf8'))
    assert.equal(statSync(result.manifestPath).mode & 0o777, 0o600)
    assert.equal(manifest.project_ref, projectRef)
    assert.equal(manifest.auth_and_storage_included, false)

    await assert.rejects(
      createPrelaunchBackup({ databaseUrl, outputDirectory }),
      /EEXIST/,
    )
  } finally {
    process.env.PATH = originalPath
    rmSync(root, { recursive: true, force: true })
  }
})


test('rejects a symbolic-link backup parent before running Supabase CLI', async () => {
  const root = mkdtempSync(join(tmpdir(), 'eah-prelaunch-backup-symlink-'))
  const target = join(root, 'target')
  const linkedParent = join(root, 'linked-parent')
  mkdirSync(target, { mode: 0o700 })
  symlinkSync(target, linkedParent, 'dir')
  try {
    await assert.rejects(
      createPrelaunchBackup({ databaseUrl, outputDirectory: join(linkedParent, 'backup') }),
      /backup output parent must be a real directory/,
    )
    assert.equal(statSync(target).mode & 0o777, 0o700)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
