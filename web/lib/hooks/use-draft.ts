import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react'

// ═══════════════════════════════════════════════════════════
// EAH — Draft persistence (localStorage, TTL 7d, versioned)
// Restore after hydration and persist only deliberate edits.
// ═══════════════════════════════════════════════════════════

const TTL_MS = 7 * 24 * 60 * 60 * 1000

type Stored<T> = { v: number; savedAt: number; data: T }

function readDraft<T>(key: string, version: number): Stored<T> | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Stored<T>
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      parsed.v !== version ||
      !Number.isFinite(parsed.savedAt) ||
      parsed.savedAt <= 0 ||
      Date.now() - parsed.savedAt > TTL_MS ||
      !('data' in parsed)
    ) {
      localStorage.removeItem(key)
      return null
    }
    return parsed
  } catch {
    try {
      localStorage.removeItem(key)
    } catch {
      // ignore unavailable storage
    }
    return null
  }
}

export function useDraft<T>(key: string, version: number, initial: T) {
  // Keep server and first client render identical. Restore browser storage only
  // after hydration to avoid rendering stored form values on the server.
  const [data, setDataState] = useState<T>(initial)
  const [hasDraft, setHasDraft] = useState(false)
  const [savedAt, setSavedAt] = useState<number | null>(null)
  const [restoreRevision, setRestoreRevision] = useState(0)
  const ready = useRef(false)
  const dirty = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    ready.current = false
    dirty.current = false
    const stored = readDraft<T>(key, version)
    const restoreTimer = setTimeout(() => {
      if (stored) {
        setDataState(stored.data)
        setHasDraft(true)
        setSavedAt(stored.savedAt)
      } else {
        setHasDraft(false)
        setSavedAt(null)
      }
      ready.current = true
      setRestoreRevision((revision) => revision + 1)
    }, 0)

    return () => {
      clearTimeout(restoreTimer)
      ready.current = false
    }
  }, [key, version])

  const setData = useCallback<Dispatch<SetStateAction<T>>>((next) => {
    dirty.current = true
    setDataState(next)
  }, [])

  useEffect(() => {
    if (!ready.current || !dirty.current) return

    const timeout = setTimeout(() => {
      try {
        const timestamp = Date.now()
        const payload: Stored<T> = { v: version, savedAt: timestamp, data }
        localStorage.setItem(key, JSON.stringify(payload))
        setSavedAt(timestamp)
        setHasDraft(true)
      } catch {
        // localStorage is full or unavailable; the in-memory form remains usable.
      }
    }, 500)
    timer.current = timeout

    return () => {
      clearTimeout(timeout)
      if (timer.current === timeout) timer.current = null
    }
  }, [key, version, data, restoreRevision])

  const clear = useCallback((resetData?: T) => {
    if (timer.current !== null) {
      clearTimeout(timer.current)
      timer.current = null
    }
    dirty.current = false
    try {
      localStorage.removeItem(key)
    } catch {
      // ignore unavailable storage
    }
    if (resetData !== undefined) setDataState(resetData)
    setHasDraft(false)
    setSavedAt(null)
  }, [key])

  return { data, setData, hasDraft, savedAt, clear }
}
