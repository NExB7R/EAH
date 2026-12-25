'use client'

import { useEffect, useRef, useState } from 'react'
import { flushQueue } from '@/lib/offline/queue'
import styles from './sw-register.module.css'

// ═══════════════════════════════════════════════════════════
// EAH — Service Worker Registration + Queue Flusher
// ═══════════════════════════════════════════════════════════

export function handleServiceWorkerControllerChange(
  state: { hadController: boolean; refreshing: boolean },
  reload: () => void,
): void {
  // The first controller belongs to installation; only an approved update
  // should refresh an existing page, and duplicate events must not reload twice.
  if (state.hadController && !state.refreshing) {
    state.refreshing = true
    reload()
    return
  }
  state.hadController = true
}

export default function SwRegister() {
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null)
  const [dismissed, setDismissed] = useState(false)
  const [isApplying, setIsApplying] = useState(false)
  const controllerChange = useRef({ hadController: false, refreshing: false })

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!('serviceWorker' in navigator)) return

    let registration: ServiceWorkerRegistration | null = null
    let installingWorker: ServiceWorker | null = null
    let onInstallingStateChange: (() => void) | null = null
    let mounted = true
    controllerChange.current = {
      hadController: Boolean(navigator.serviceWorker.controller),
      refreshing: false,
    }

    const revealWaitingWorker = (worker: ServiceWorker | null | undefined) => {
      // A security update may call skipWaiting() during install to remove legacy
      // private caches. Only show consent for a worker that is still truly waiting.
      if (
        !mounted ||
        !worker ||
        !navigator.serviceWorker.controller ||
        registration?.waiting !== worker ||
        worker.state !== 'installed'
      ) {
        return
      }
      setWaitingWorker(worker)
      setDismissed(false)
      setIsApplying(false)
    }

    const watchInstallingWorker = () => {
      const worker = registration?.installing
      if (!worker || worker === installingWorker) return

      if (installingWorker && onInstallingStateChange) {
        installingWorker.removeEventListener('statechange', onInstallingStateChange)
      }

      installingWorker = worker
      onInstallingStateChange = () => {
        if (worker.state === 'installed') {
          revealWaitingWorker(registration?.waiting ?? worker)
        }
      }
      worker.addEventListener('statechange', onInstallingStateChange)

      // The install may finish before the listener is attached.
      if (worker.state === 'installed') {
        revealWaitingWorker(registration?.waiting ?? worker)
      }
    }

    const onUpdateFound = () => {
      watchInstallingWorker()
    }

    const onMessage = (event: MessageEvent) => {
      if (event.data?.type === 'FLUSH_QUEUE') {
        void flushQueue()
      }
    }

    const onOnline = () => {
      void flushQueue()
    }

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible' && registration) {
        void registration.update().catch(() => {})
      }
    }

    const onControllerChange = () => {
      handleServiceWorkerControllerChange(controllerChange.current, () => window.location.reload())
    }

    navigator.serviceWorker.addEventListener('message', onMessage)
    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange)
    window.addEventListener('online', onOnline)
    document.addEventListener('visibilitychange', onVisibilityChange)

    // Revalidate the worker script so browser/CDN caches cannot retain an old build.
    void navigator.serviceWorker
      .register('/sw.js', { scope: '/', updateViaCache: 'none' })
      .then((nextRegistration) => {
        if (!mounted) return
        registration = nextRegistration
        registration.addEventListener('updatefound', onUpdateFound)
        revealWaitingWorker(registration.waiting)
        watchInstallingWorker()
      })
      .catch(() => {})

    // Flush pending offline actions on startup without changing their queue policy.
    void flushQueue()

    return () => {
      mounted = false
      navigator.serviceWorker.removeEventListener('message', onMessage)
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange)
      window.removeEventListener('online', onOnline)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      registration?.removeEventListener('updatefound', onUpdateFound)
      if (installingWorker && onInstallingStateChange) {
        installingWorker.removeEventListener('statechange', onInstallingStateChange)
      }
    }
  }, [])

  const applyUpdate = () => {
    if (!waitingWorker || isApplying) return
    setIsApplying(true)
    waitingWorker.postMessage({ type: 'SKIP_WAITING' })
  }

  if (!waitingWorker || dismissed) return null

  return (
    <aside className={styles.prompt} role="status" aria-live="polite" aria-atomic="true">
      <span className={styles.icon} aria-hidden="true">↻</span>
      <div className={styles.copy}>
        <strong>في تحديث جديد من EAH</strong>
        <span>نسخة أحدث جاهزة. حدّث دلوقتي أو كمّل على النسخة الحالية.</span>
      </div>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.primary}
          onClick={applyUpdate}
          disabled={isApplying}
        >
          {isApplying ? 'جارٍ التحديث…' : 'حدّث الآن'}
        </button>
        <button
          type="button"
          className={styles.secondary}
          onClick={() => setDismissed(true)}
          disabled={isApplying}
        >
          لاحقًا
        </button>
      </div>
    </aside>
  )
}
