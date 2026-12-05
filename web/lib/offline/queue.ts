import { idbGetAll, idbSetStrict, idbDelete, STORES } from './db'

// ═══════════════════════════════════════════════════════════
// EAH — Pending Actions Queue (Offline → Sync)
// ═══════════════════════════════════════════════════════════

export type PendingType = 'favorite' | 'follow' | 'like'

export type PendingAction = {
  id?: number
  ownerUserId: string
  type: PendingType
  payload: Record<string, unknown>
  createdAt: number
  attempts: number
}

export async function enqueue(
  action: Omit<PendingAction, 'id' | 'createdAt' | 'attempts'>,
): Promise<void> {
  await idbSetStrict(STORES.pending, {
    ...action,
    createdAt: Date.now(),
    attempts: 0,
  })
  await registerBackgroundSync()
}

export async function getPending(): Promise<PendingAction[]> {
  return idbGetAll<PendingAction>(STORES.pending)
}

export async function clearPending(): Promise<void> {
  const all = await getPending()
  for (const a of all) {
    if (a.id) await idbDelete(STORES.pending, a.id)
  }
}

// ─── Flush — يبعت كل العمليات المعلقة ───
export async function flushQueue(): Promise<{ flushed: number; failed: number; discarded: number }> {
  if (typeof navigator === 'undefined' || !navigator.onLine) {
    return { flushed: 0, failed: 0, discarded: 0 }
  }

  const queue = await getPending()
  if (queue.length === 0) return { flushed: 0, failed: 0, discarded: 0 }

  let flushed = 0
  let failed = 0
  let discarded = 0

  for (const action of queue) {
    if (
      typeof action.ownerUserId !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        action.ownerUserId,
      )
    ) {
      if (action.id) await idbDelete(STORES.pending, action.id)
      discarded++
      continue
    }

    try {
      const res = await fetch('/api/offline/flush', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ownerUserId: action.ownerUserId, type: action.type, payload: action.payload }),
      })

      if (res.ok) {
        if (action.id) await idbDelete(STORES.pending, action.id)
        flushed++
      } else {
        // This is a permanent validation failure, not a network issue. Do not keep
        // retrying a review that cannot be attached to a completed platform order.
        if (res.status === 409) {
          const payload = (await res.json().catch(() => null)) as
            | { code?: string; discard?: boolean }
            | null
          if (typeof payload?.code === 'string' && payload.discard === true) {
            if (action.id) await idbDelete(STORES.pending, action.id)
            discarded++
            failed++
            continue
          }
        }

        // حاول تاني — بس زوّد الـ attempts
        const next: PendingAction = { ...action, attempts: action.attempts + 1 }
        // لو تجاوز 5 محاولات — ارفضه
        if (next.attempts >= 5) {
          if (action.id) await idbDelete(STORES.pending, action.id)
        } else {
          await idbSetStrict(STORES.pending, next)
        }
        failed++
      }
    } catch {
      failed++
    }
  }

  if (discarded > 0 && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('eah:offline-queue-discarded', { detail: { count: discarded } }))
  }

  return { flushed, failed, discarded }
}

// ─── Background Sync Registration ───
export async function registerBackgroundSync(): Promise<void> {
  if (typeof window === 'undefined') return
  if (!('serviceWorker' in navigator)) return

  try {
    const reg = await navigator.serviceWorker.ready
    const sync = (
      reg as ServiceWorkerRegistration & { sync?: { register: (tag: string) => Promise<void> } }
    ).sync
    if (sync) {
      await sync.register('eah-queue')
    }
  } catch {
    /* ignore — browser لا يدعم */
  }
}
