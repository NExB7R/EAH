import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const QUALITY_WORKFLOW_PATH = join(
  __dirname,
  '..',
  '..',
  '.github',
  'workflows',
  'quality.yml',
)

describe('CI changed-file Prettier scope', () => {
  const workflow = readFileSync(QUALITY_WORKFLOW_PATH, 'utf-8')

  it('runs Git path discovery from the repository root, not web/', () => {
    expect(workflow).toContain('git -C "$GITHUB_WORKSPACE" diff --name-only')
    expect(workflow).toContain('git -C "$GITHUB_WORKSPACE" ls-files')
    expect(workflow).toContain('done < "$changed_paths_file"')
    expect(workflow).not.toContain(
      'git diff --name-only --diff-filter=ACMR -z "$PR_BASE_SHA...HEAD" -- web/',
    )
  })

  it('fails closed when a pull-request base SHA or repository root is missing', () => {
    expect(workflow).toContain(
      ': "${GITHUB_WORKSPACE:?GITHUB_WORKSPACE is required}"',
    )
    expect(workflow).toContain(
      ': "${PR_BASE_SHA:?PR_BASE_SHA is required for pull requests}"',
    )
  })

  it('checks the paths returned from the repository-root diff relative to web/', () => {
    expect(workflow).toContain('files+=("${path#web/}")')
    expect(workflow).toContain('npx prettier --check "${files[@]}"')
    expect(workflow).toContain('Checking %s changed file(s)')
  })
})
