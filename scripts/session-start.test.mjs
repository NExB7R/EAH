import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import {
  formatReport,
  getCheckFailures,
  inspectRepository,
} from './session-start.mjs'

async function createRepository(branch = 'main', checkpointHeading = 'Latest source/tooling checkpoint') {
  const root = await mkdtemp(join(tmpdir(), 'eah-session-bootstrap-'))
  const run = (args) =>
    execFileSync('git', args, {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      env: {
        ...process.env,
        GIT_CONFIG_GLOBAL: '/dev/null',
        GIT_TERMINAL_PROMPT: '0',
      },
    }).trim()

  run(['init', '--quiet', '--initial-branch=' + branch])
  run(['config', 'user.name', 'EAH bootstrap test'])
  run(['config', 'user.email', 'eah-bootstrap-test@example.invalid'])
  await writeFile(join(root, 'README.md'), 'temporary local Git test\n')
  await mkdir(join(root, 'web', 'app'), { recursive: true })
  await writeFile(join(root, 'web', 'app', 'source.ts'), 'export const source = true\n')
  run(['add', 'README.md', 'web/app/source.ts'])
  run(['commit', '--quiet', '-m', 'temporary source fixture'])

  const sourceCheckpoint = run(['rev-parse', 'HEAD'])
  await mkdir(join(root, 'docs'), { recursive: true })
  await writeFile(
    join(root, 'docs', 'SESSION_STATE.md'),
    '**' + checkpointHeading + ':** `' + sourceCheckpoint + '`\n',
  )
  run(['add', 'docs/SESSION_STATE.md'])
  run(['commit', '--quiet', '-m', 'temporary session snapshot'])

  return { root, run }
}

test('reports local main HEAD and a clean working tree', async (t) => {
  const repo = await createRepository()
  t.after(() => rm(repo.root, { recursive: true, force: true }))

  const state = inspectRepository(repo.root)

  assert.equal(state.branch, 'main')
  assert.match(state.head, /^[0-9a-f]{12}$/)
  assert.equal(state.dirty, false)
  assert.equal(state.changedCount, 0)
  assert.deepEqual(getCheckFailures(state), [])
  assert.match(formatReport(state), /read-only/i)
})

test('reports a current canonical session snapshot without network access', async (t) => {
  const repo = await createRepository()
  t.after(() => rm(repo.root, { recursive: true, force: true }))

  const state = inspectRepository(repo.root)

  assert.equal(state.sessionStateFreshness.status, 'current', JSON.stringify(state.sessionStateFreshness))
  assert.equal(state.sessionStateFreshness.commitsBehind, 0)
  assert.match(formatReport(state), /Session state: CURRENT/)
})

test('accepts the prior application/UI source checkpoint heading', async (t) => {
  const repo = await createRepository('main', 'Latest application/UI source checkpoint')
  t.after(() => rm(repo.root, { recursive: true, force: true }))

  const state = inspectRepository(repo.root)

  assert.equal(state.sessionStateFreshness.status, 'current', JSON.stringify(state.sessionStateFreshness))
  assert.equal(state.sessionStateFreshness.commitsBehind, 0)
})

test('accepts the legacy application/UI code checkpoint heading', async (t) => {
  const repo = await createRepository('main', 'Latest application/UI code')
  t.after(() => rm(repo.root, { recursive: true, force: true }))

  const state = inspectRepository(repo.root)

  assert.equal(state.sessionStateFreshness.status, 'current', JSON.stringify(state.sessionStateFreshness))
  assert.equal(state.sessionStateFreshness.commitsBehind, 0)
})

test('ignores root AGENTS.md policy commits when computing source freshness', async (t) => {
  const repo = await createRepository()
  t.after(() => rm(repo.root, { recursive: true, force: true }))

  await writeFile(join(repo.root, 'AGENTS.md'), 'repository policy update\\n')
  repo.run(['add', 'AGENTS.md'])
  repo.run(['commit', '--quiet', '-m', 'update repository policy'])

  const state = inspectRepository(repo.root)

  assert.equal(state.sessionStateFreshness.status, 'current', JSON.stringify(state.sessionStateFreshness))
  assert.equal(state.sessionStateFreshness.commitsBehind, 0)
})

test('warns when application commits are newer than the canonical session snapshot', async (t) => {
  const repo = await createRepository()
  t.after(() => rm(repo.root, { recursive: true, force: true }))

  await writeFile(
    join(repo.root, 'web', 'app', 'new-feature.ts'),
    'export const newFeature = true\n',
  )
  repo.run(['add', 'web/app/new-feature.ts'])
  repo.run(['commit', '--quiet', '-m', 'new application change'])

  const state = inspectRepository(repo.root)
  const report = formatReport(state)

  assert.equal(state.sessionStateFreshness.status, 'stale', JSON.stringify(state.sessionStateFreshness))
  assert.equal(state.sessionStateFreshness.commitsBehind, 1)
  assert.match(report, /Session state: STALE/)
  assert.match(report, /Refresh docs\/SESSION_STATE\.md/)
  assert.deepEqual(getCheckFailures(state), [])
})

test('detects tracked and untracked work without changing it', async (t) => {
  const repo = await createRepository()
  t.after(() => rm(repo.root, { recursive: true, force: true }))

  await writeFile(join(repo.root, 'README.md'), 'local edit\n')
  await writeFile(join(repo.root, 'notes.txt'), 'untracked\n')

  const headBefore = repo.run(['rev-parse', 'HEAD'])
  const statusBefore = repo.run(['status', '--porcelain=v1', '--untracked-files=normal'])
  const state = inspectRepository(repo.root)
  const headAfter = repo.run(['rev-parse', 'HEAD'])
  const statusAfter = repo.run(['status', '--porcelain=v1', '--untracked-files=normal'])

  assert.equal(state.dirty, true)
  assert.equal(state.changedCount, 2)
  assert.ok(getCheckFailures(state).some((failure) => failure.includes('Working tree')))
  assert.equal(headAfter, headBefore)
  assert.equal(statusAfter, statusBefore)
})

test('rejects a non-main branch in check mode', async (t) => {
  const repo = await createRepository('feature/inspection-only')
  t.after(() => rm(repo.root, { recursive: true, force: true }))

  const state = inspectRepository(repo.root)

  assert.equal(state.branch, 'feature/inspection-only')
  assert.ok(getCheckFailures(state).some((failure) => failure.includes('not main')))
})

test('rejects local commits that differ from the last-fetched upstream', () => {
  const state = {
    branch: 'main',
    dirty: false,
    upstream: 'origin/main',
    ahead: 0,
    behind: 3,
  }

  assert.ok(getCheckFailures(state).some((failure) => failure.includes('last-fetched upstream')))
})

test('reports missing upstream without attempting network access', async (t) => {
  const repo = await createRepository()
  t.after(() => rm(repo.root, { recursive: true, force: true }))

  const state = inspectRepository(repo.root)
  const report = formatReport(state)

  assert.equal(state.upstream, null)
  assert.match(report, /no remote was contacted/i)
  assert.match(report, /no fetch\/pull/i)
})
