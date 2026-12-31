import { execFileSync, spawnSync } from 'node:child_process'
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'

const QUALITY_WORKFLOW_PATH = join(__dirname, '..', '..', '.github', 'workflows', 'quality.yml')
const workflow = readFileSync(QUALITY_WORKFLOW_PATH, 'utf-8')
const temporaryDirectories: string[] = []

function extractChangedFilePrettierScript() {
  const startMarker = '      - name: Prettier (changed files — blocking)'
  const endMarker = '\n      - name: Prettier (full repository baseline — informational)'
  const start = workflow.indexOf(startMarker)
  const end = workflow.indexOf(endMarker, start)

  expect(start).toBeGreaterThanOrEqual(0)
  expect(end).toBeGreaterThan(start)

  const step = workflow.slice(start, end)
  const runBlock = step.match(/\n        run: \|\n([\s\S]*)$/)
  const script = runBlock?.[1]

  if (script === undefined) {
    throw new Error('Unable to extract the changed-file Prettier run block from quality.yml')
  }

  return script
    .split('\n')
    .map((line) => (line.startsWith('          ') ? line.slice(10) : line))
    .join('\n')
    .trimEnd()
}

function git(args: string[], cwd: string) {
  execFileSync('git', args, { cwd, stdio: 'ignore' })
}

function createGitFixture() {
  const root = mkdtempSync(join(tmpdir(), 'eah-prettier-scope-'))
  temporaryDirectories.push(root)

  const web = join(root, 'web')
  const app = join(web, 'app')
  const bin = join(root, 'bin')
  const runnerTemp = join(root, 'runner-temp')
  const capture = join(root, 'prettier-args.nul')

  mkdirSync(app, { recursive: true })
  mkdirSync(bin)
  mkdirSync(runnerTemp)

  git(['init', '-q'], root)
  git(['config', 'user.name', 'EAH CI Test'], root)
  git(['config', 'user.email', 'eah-ci-test@example.invalid'], root)

  writeFileSync(join(app, 'existing.ts'), 'export const existing = true\n')
  writeFileSync(join(root, 'README.md'), 'Initial documentation\n')
  git(['add', '.'], root)
  git(['commit', '-m', 'initial fixture'], root)
  const baseSha = execFileSync('git', ['rev-parse', 'HEAD'], {
    cwd: root,
    encoding: 'utf-8',
  }).trim()

  writeFileSync(join(app, 'new page.tsx'), 'export const Page = () => null\n')
  writeFileSync(join(app, 'new-script.mjs'), 'export const ready = true\n')
  writeFileSync(join(root, 'README.md'), 'Updated documentation\n')
  git(['add', '.'], root)
  git(['commit', '-m', 'feature fixture'], root)
  const featureSha = execFileSync('git', ['rev-parse', 'HEAD'], {
    cwd: root,
    encoding: 'utf-8',
  }).trim()

  const fakeNpx = join(bin, 'npx')
  const fakeNpxScript = [
    '#!/usr/bin/env bash',
    'printf \'%s\\0\' "$@" >> "$PRETTIER_CAPTURE"',
    "printf 'mock prettier invoked\\n'",
    '',
  ].join('\n')
  writeFileSync(fakeNpx, fakeNpxScript)
  chmodSync(fakeNpx, 0o755)

  return { root, web, app, bin, runnerTemp, capture, baseSha, featureSha }
}

function runPrettierStep(
  fixture: ReturnType<typeof createGitFixture>,
  options: {
    event: string
    baseSha?: string
    beforeSha?: string
    headSha?: string
    mergeSha?: string
  },
) {
  const script = extractChangedFilePrettierScript()
  const env = {
    ...process.env,
    GITHUB_WORKSPACE: fixture.root,
    RUNNER_TEMP: fixture.runnerTemp,
    EVENT_NAME: options.event,
    PR_BASE_SHA: options.baseSha ?? '',
    PR_HEAD_SHA: options.headSha ?? '',
    BEFORE_SHA: options.beforeSha ?? '',
    GITHUB_SHA: options.mergeSha ?? options.headSha ?? '',
    PRETTIER_CAPTURE: fixture.capture,
    PATH: fixture.bin + ':' + (process.env.PATH ?? ''),
  }

  return spawnSync('bash', ['--noprofile', '--norc', '-e', '-u', '-o', 'pipefail', '-c', script], {
    cwd: fixture.web,
    env,
    encoding: 'utf-8',
  })
}

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) {
    rmSync(directory, { recursive: true, force: true })
  }
})

describe('CI changed-file Prettier scope', () => {
  it('runs Git path discovery from the repository root, not web/', () => {
    expect(workflow).toContain('git -C "$GITHUB_WORKSPACE" diff --name-only')
    expect(workflow).toContain('git -C "$GITHUB_WORKSPACE" ls-files')
    expect(workflow).toContain('done < "$changed_paths_file"')
    expect(workflow).toContain('PR_HEAD_SHA: ${{ github.event.pull_request.head.sha }}')
    expect(workflow).toContain('PR_BASE_SHA...$PR_HEAD_SHA')
    expect(workflow).not.toContain('PR_BASE_SHA...HEAD')
  })

  it('fails closed when a pull-request base SHA or repository root is missing', () => {
    expect(workflow).toContain('GITHUB_WORKSPACE is required')
    expect(workflow).toContain('PR_BASE_SHA is required for pull requests')
    expect(workflow).toContain('PR_HEAD_SHA is required for pull requests')
  })

  it('checks PR changes relative to web/ and preserves spaces in filenames', () => {
    const fixture = createGitFixture()
    const result = runPrettierStep(fixture, {
      event: 'pull_request',
      baseSha: fixture.baseSha,
      headSha: fixture.featureSha,
    })
    const args = readFileSync(fixture.capture, 'utf-8').split('\0').filter(Boolean)

    expect(result.status, result.stderr).toBe(0)
    expect(result.stdout).toContain('Checking 2 changed file(s)')
    expect(args).toContain('prettier')
    expect(args).toContain('--check')
    expect(args).toContain('app/new page.tsx')
    expect(args).toContain('app/new-script.mjs')
    expect(args).not.toContain('README.md')
    expect(args).not.toContain('web/app/new page.tsx')
  })

  it('excludes base-only changes from a synthetic pull-request merge ref', () => {
    const fixture = createGitFixture()
    git(['branch', 'feature-head'], fixture.root)
    git(['checkout', '-q', '-b', 'base-updates', fixture.baseSha], fixture.root)

    writeFileSync(join(fixture.app, 'base-only.ts'), 'export const baseOnly = true\n')
    git(['add', '.'], fixture.root)
    git(['commit', '-m', 'base-only update'], fixture.root)
    const latestBaseSha = execFileSync('git', ['rev-parse', 'HEAD'], {
      cwd: fixture.root,
      encoding: 'utf-8',
    }).trim()

    git(['merge', '--no-ff', 'feature-head', '-m', 'synthetic pull request merge'], fixture.root)
    const mergeSha = execFileSync('git', ['rev-parse', 'HEAD'], {
      cwd: fixture.root,
      encoding: 'utf-8',
    }).trim()

    const result = runPrettierStep(fixture, {
      event: 'pull_request',
      baseSha: latestBaseSha,
      headSha: fixture.featureSha,
      mergeSha,
    })
    const args = readFileSync(fixture.capture, 'utf-8').split('\0').filter(Boolean)

    expect(result.status, result.stderr).toBe(0)
    expect(result.stdout).toContain('Checking 2 changed file(s)')
    expect(args).toContain('app/new page.tsx')
    expect(args).toContain('app/new-script.mjs')
    expect(args).not.toContain('app/base-only.ts')
  })

  it('uses the exact before/head range for push events', () => {
    const fixture = createGitFixture()
    writeFileSync(join(fixture.app, 'push-only.ts'), 'export const pushed = true\n')
    git(['add', '.'], fixture.root)
    git(['commit', '-m', 'push fixture'], fixture.root)
    const pushSha = execFileSync('git', ['rev-parse', 'HEAD'], {
      cwd: fixture.root,
      encoding: 'utf-8',
    }).trim()

    const result = runPrettierStep(fixture, {
      event: 'push',
      beforeSha: fixture.featureSha,
      headSha: pushSha,
    })
    const args = readFileSync(fixture.capture, 'utf-8').split('\0').filter(Boolean)

    expect(result.status, result.stderr).toBe(0)
    expect(result.stdout).toContain('Checking 1 changed file(s)')
    expect(args).toContain('app/push-only.ts')
    expect(args).not.toContain('app/new page.tsx')
  })

  it('falls back to the complete tracked web source set for non-diff events', () => {
    const fixture = createGitFixture()
    const result = runPrettierStep(fixture, { event: 'workflow_dispatch' })
    const args = readFileSync(fixture.capture, 'utf-8').split('\0').filter(Boolean)

    expect(result.status, result.stderr).toBe(0)
    expect(result.stdout).toContain('Checking 3 changed file(s)')
    expect(args).toContain('app/existing.ts')
    expect(args).toContain('app/new page.tsx')
    expect(args).toContain('app/new-script.mjs')
  })

  it('rejects a pull request without a base SHA instead of reporting an empty pass', () => {
    const fixture = createGitFixture()
    const result = runPrettierStep(fixture, { event: 'pull_request' })

    expect(result.status).not.toBe(0)
    expect(result.stderr).toContain('PR_BASE_SHA is required for pull requests')
  })
})
