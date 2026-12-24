import { describe, expect, it } from 'vitest'
import { getReleaseNotes, RELEASE_NOTE_CATEGORIES } from './release-notes'

describe('source-controlled release notes', () => {
  it('supports the four user-facing update categories', () => {
    expect(RELEASE_NOTE_CATEGORIES).toEqual(['feature', 'improvement', 'fix', 'removal'])
  })

  it('keeps preview notes available to QA reviewers', () => {
    const notes = getReleaseNotes('preview')

    expect(notes).toHaveLength(1)
    expect(notes[0]?.status).toBe('preview')
    expect(notes[0]?.title).toContain('تحديث')
  })

  it('does not expose preview-only notes to Production users', () => {
    expect(getReleaseNotes('production')).toEqual([])
  })

  it('keeps the preview catalog available in local development', () => {
    expect(getReleaseNotes(undefined)).toHaveLength(1)
  })
})
