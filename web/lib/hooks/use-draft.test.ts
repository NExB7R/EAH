import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useDraft } from './use-draft'

const KEY = 'eah-use-draft-test'
const INITIAL = { name: '' }

describe('useDraft', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.clearAllTimers()
    vi.useRealTimers()
    localStorage.clear()
  })

  it('does not persist untouched initial data', () => {
    const { unmount } = renderHook(() => useDraft(KEY, 1, INITIAL))

    act(() => {
      vi.advanceTimersByTime(600)
    })

    expect(localStorage.getItem(KEY)).toBeNull()
    unmount()
  })

  it('restores a saved draft after the first hydrated render', () => {
    const saved = { v: 1, savedAt: Date.now(), data: { name: 'مخبز البلد' } }
    localStorage.setItem(KEY, JSON.stringify(saved))

    const { result, unmount } = renderHook(() => useDraft(KEY, 1, INITIAL))

    // The server and first browser render both use the same initial state.
    expect(result.current.data).toEqual(INITIAL)

    act(() => {
      vi.advanceTimersByTime(0)
    })

    expect(result.current.data).toEqual({ name: 'مخبز البلد' })
    expect(result.current.hasDraft).toBe(true)
    expect(result.current.savedAt).toBe(saved.savedAt)
    unmount()
  })

  it('persists deliberate edits and exposes the saved state', () => {
    const { result, unmount } = renderHook(() => useDraft(KEY, 1, INITIAL))

    act(() => {
      vi.advanceTimersByTime(0)
    })
    act(() => {
      result.current.setData((current) => ({ ...current, name: 'نشاط جديد' }))
    })
    act(() => {
      vi.advanceTimersByTime(500)
    })

    expect(JSON.parse(localStorage.getItem(KEY) ?? 'null')).toMatchObject({
      v: 1,
      data: { name: 'نشاط جديد' },
    })
    expect(result.current.hasDraft).toBe(true)
    unmount()
  })

  it('clears and resets without writing an empty draft again', () => {
    localStorage.setItem(
      KEY,
      JSON.stringify({ v: 1, savedAt: Date.now(), data: { name: 'مسودة قديمة' } }),
    )
    const { result, unmount } = renderHook(() => useDraft(KEY, 1, INITIAL))

    act(() => {
      vi.advanceTimersByTime(0)
    })
    act(() => {
      result.current.clear(INITIAL)
    })
    act(() => {
      vi.advanceTimersByTime(600)
    })

    expect(result.current.data).toEqual(INITIAL)
    expect(result.current.hasDraft).toBe(false)
    expect(result.current.savedAt).toBeNull()
    expect(localStorage.getItem(KEY)).toBeNull()

    act(() => {
      result.current.setData({ name: 'مسودة جديدة' })
    })
    act(() => {
      vi.advanceTimersByTime(500)
    })

    expect(JSON.parse(localStorage.getItem(KEY) ?? 'null').data).toEqual({
      name: 'مسودة جديدة',
    })
    unmount()
  })
})
