#!/usr/bin/env node

import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

function git(args, cwd) {
  return execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    env: {
      ...process.env,
      GIT_OPTIONAL_LOCKS: '0',
      GIT_TERMINAL_PROMPT: '0',
    },
  }).trim()
}

/**
 * Inspect only local Git metadata. This never fetches, pulls, changes refs,
 * stages files, reads environment files, or contacts providers.
 */
export function inspectRepository(cwd = process.cwd()) {
  const root = git(['rev-parse', '--show-toplevel'], cwd)
  const branch = git(['branch', '--show-current'], root)
  const head = git(['rev-parse', '--short=12', 'HEAD'], root)
  const statusOutput = git(
    ['status', '--porcelain=v1', '--untracked-files=normal'],
    root,
  )
  const changedPaths = statusOutput
    ? statusOutput.split(/\r?\n/).filter(Boolean)
    : []

  let upstream = null
  let ahead = null
  let behind = null

  try {
    upstream = git(
      ['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{upstream}'],
      root,
    )
  } catch {
    // A missing upstream is normal for an isolated checkout.
  }

  if (upstream) {
    try {
      const counts = git(
        ['rev-list', '--left-right', '--count', 'HEAD...' + upstream],
        root,
      ).split(/\s+/).map(Number)

      if (counts.length === 2 && counts.every(Number.isFinite)) {
        ahead = counts[0]
        behind = counts[1]
      }
    } catch {
      // Keep the upstream name but report an unavailable local comparison.
    }
  }

  return {
    root,
    branch: branch || '(detached HEAD)',
    head,
    dirty: changedPaths.length > 0,
    changedCount: changedPaths.length,
    upstream,
    ahead,
    behind,
  }
}

export function getCheckFailures(state) {
  const failures = []

  if (state.branch !== 'main') {
    failures.push('Current branch is not main.')
  }

  if (state.dirty) {
    failures.push('Working tree contains local changes; inspect and preserve them first.')
  }

  if (
    state.upstream &&
    Number.isInteger(state.ahead) &&
    Number.isInteger(state.behind) &&
    (state.ahead > 0 || state.behind > 0)
  ) {
    failures.push(
      'Local main differs from its last-fetched upstream; review and synchronize safely.',
    )
  }

  return failures
}

export function formatReport(state) {
  const lines = [
    'EAH session bootstrap — local, read-only',
    'Repository: ' + state.root,
    'Branch: ' + state.branch,
    'HEAD: ' + state.head,
    'Working tree: ' + (
      state.dirty ? 'CHANGED (' + state.changedCount + ' path entries)' : 'CLEAN'
    ),
  ]

  if (state.upstream) {
    if (Number.isInteger(state.ahead) && Number.isInteger(state.behind)) {
      lines.push(
        'Upstream: ' + state.upstream +
        ' (last fetched refs): ' + state.ahead + ' ahead / ' + state.behind + ' behind',
      )
      if (state.behind > 0) {
        lines.push(
          'Sync needed: inspect local work, then fetch and use fast-forward-only pull when safe.',
        )
      }
      if (state.ahead > 0) {
        lines.push('Local commits are not in the tracking ref; review before pushing.')
      }
    } else {
      lines.push('Upstream: ' + state.upstream + ' (local comparison unavailable)')
    }
  } else {
    lines.push('Upstream: not configured; no remote was contacted.')
  }

  lines.push(
    'Next: read AGENTS.md, then docs/SESSION_STATE.md, then only the domain docs required.',
  )
  lines.push(
    'Safety: no fetch/pull, checkout, stage/commit, environment-file read, secret output, DB or deployment action.',
  )

  return lines.join('\n')
}

export function main(args = process.argv.slice(2), cwd = process.cwd()) {
  const check = args.includes('--check')
  const help = args.includes('--help') || args.includes('-h')
  const unknown = args.filter((arg) => !['--check', '--help', '-h'].includes(arg))

  if (help) {
    process.stdout.write(
      'Usage: node scripts/session-start.mjs [--check]\n' +
      '  Default: print local Git state and the required reading order.\n' +
      '  --check: return non-zero unless main is clean and aligned with its last-fetched upstream.\n',
    )
    return 0
  }

  if (unknown.length > 0) {
    process.stderr.write('Unknown option: ' + unknown.join(' ') + '\n')
    return 2
  }

  try {
    const state = inspectRepository(cwd)
    process.stdout.write(formatReport(state) + '\n')

    if (!check) return 0

    const failures = getCheckFailures(state)
    if (failures.length > 0) {
      process.stderr.write('Check failed:\n- ' + failures.join('\n- ') + '\n')
      return 1
    }

    process.stdout.write('Check passed: main branch, clean tree and aligned last-fetched upstream (when configured).\n')
    return 0
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    process.stderr.write(
      'Could not inspect the local Git repository: ' + message + '\n' +
      'Run this command from inside the EAH Git checkout.\n',
    )
    return 2
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  process.exitCode = main()
}
