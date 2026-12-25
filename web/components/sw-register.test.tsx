import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import SwRegister, { handleServiceWorkerControllerChange } from './sw-register'

vi.mock('@/lib/offline/queue', () => ({
  flushQueue: vi.fn().mockResolvedValue({ flushed: 0, failed: 0, discarded: 0 }),
}))

type WorkerState = 'installing' | 'installed' | 'activated'

function createWorker(initialState: WorkerState = 'installed') {
  const target = new EventTarget()
  let state = initialState

  Object.defineProperty(target, 'state', { get: () => state })
  Object.assign(target, { postMessage: vi.fn() })

  return {
    worker: target as unknown as ServiceWorker,
    setState(nextState: WorkerState) {
      state = nextState
      target.dispatchEvent(new Event('statechange'))
    },
  }
}

function createRegistration({
  waiting = null,
  installing = null,
}: {
  waiting?: ServiceWorker | null
  installing?: ServiceWorker | null
} = {}) {
  const target = new EventTarget()
  let waitingWorker = waiting
  let installingWorker = installing

  Object.defineProperties(target, {
    waiting: { get: () => waitingWorker },
    installing: { get: () => installingWorker },
  })
  Object.assign(target, { update: vi.fn().mockResolvedValue(undefined) })

  return {
    registration: target as unknown as ServiceWorkerRegistration,
    setWaiting(worker: ServiceWorker | null) {
      waitingWorker = worker
    },
    setInstalling(worker: ServiceWorker | null) {
      installingWorker = worker
    },
  }
}

function installServiceWorker({
  controlled = true,
  waiting = true,
  installing = null,
}: {
  controlled?: boolean
  waiting?: boolean
  installing?: ServiceWorker | null
} = {}) {
  const waitingWorker = waiting ? createWorker('installed') : null
  const controller = controlled ? createWorker('activated').worker : null
  const registration = createRegistration({
    waiting: waitingWorker?.worker ?? null,
    installing,
  })
  const target = new EventTarget()
  Object.defineProperty(target, 'controller', { get: () => controller })
  Object.assign(target, {
    register: vi.fn().mockResolvedValue(registration.registration),
  })
  Object.defineProperty(navigator, 'serviceWorker', {
    configurable: true,
    value: target as unknown as ServiceWorkerContainer,
  })

  return {
    container: target as unknown as ServiceWorkerContainer,
    registration,
    waitingWorker,
  }
}

const originalServiceWorkerDescriptor = Object.getOwnPropertyDescriptor(
  navigator,
  'serviceWorker',
)

describe('SwRegister update consent', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()

    if (originalServiceWorkerDescriptor) {
      Object.defineProperty(navigator, 'serviceWorker', originalServiceWorkerDescriptor)
    } else {
      Reflect.deleteProperty(navigator, 'serviceWorker')
    }
  })

  it('offers an update only to a page that is already controlled', async () => {
    const fixture = installServiceWorker({ controlled: true, waiting: true })

    render(<SwRegister />)

    const laterButton = await screen.findByRole('button', { name: 'لاحقًا' })
    expect(screen.getByText('في تحديث جديد من EAH')).toBeInTheDocument()

    fireEvent.click(laterButton)

    expect(screen.queryByRole('button', { name: 'حدّث الآن' })).not.toBeInTheDocument()
    expect(fixture.waitingWorker?.worker.postMessage).not.toHaveBeenCalled()
  })

  it('sends SKIP_WAITING only after the user selects Update now', async () => {
    const fixture = installServiceWorker({ controlled: true, waiting: true })

    render(<SwRegister />)

    const updateButton = await screen.findByRole('button', { name: 'حدّث الآن' })
    fireEvent.click(updateButton)

    expect(fixture.waitingWorker?.worker.postMessage).toHaveBeenCalledWith({
      type: 'SKIP_WAITING',
    })
    expect(screen.getByRole('button', { name: 'جارٍ التحديث…' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'لاحقًا' })).toBeDisabled()
  })

  it('does not reload the page when the first service worker takes control', () => {
    const state = { hadController: false, refreshing: false }
    const reload = vi.fn()

    handleServiceWorkerControllerChange(state, reload)

    expect(reload).not.toHaveBeenCalled()
    expect(state.hadController).toBe(true)
    expect(state.refreshing).toBe(false)
  })

  it('reloads an existing controlled tab exactly once after an approved update activates', () => {
    const state = { hadController: true, refreshing: false }
    const reload = vi.fn()

    handleServiceWorkerControllerChange(state, reload)
    handleServiceWorkerControllerChange(state, reload)

    expect(reload).toHaveBeenCalledOnce()
    expect(state.refreshing).toBe(true)
  })

  it('offers a later service-worker update after the current one was dismissed', async () => {
    const fixture = installServiceWorker({ controlled: true, waiting: true })

    render(<SwRegister />)

    fireEvent.click(await screen.findByRole('button', { name: 'لاحقًا' }))
    expect(screen.queryByRole('button', { name: 'حدّث الآن' })).not.toBeInTheDocument()

    const nextWorker = createWorker('installing')
    fixture.registration.setWaiting(nextWorker.worker)
    fixture.registration.setInstalling(nextWorker.worker)
    fixture.registration.registration.dispatchEvent(new Event('updatefound'))
    nextWorker.setState('installed')

    expect(await screen.findByRole('button', { name: 'حدّث الآن' })).toBeInTheDocument()
  })

  it('does not show consent for a security worker that has already skipped waiting', async () => {
    const installingWorker = createWorker('installing')
    const fixture = installServiceWorker({
      controlled: true,
      waiting: false,
      installing: installingWorker.worker,
    })

    render(<SwRegister />)

    await waitFor(() => expect(fixture.container.register).toHaveBeenCalledOnce())
    fixture.registration.setInstalling(installingWorker.worker)
    fixture.registration.registration.dispatchEvent(new Event('updatefound'))

    // The install handler found a legacy private cache and called skipWaiting().
    fixture.registration.setWaiting(null)
    installingWorker.setState('installed')

    expect(screen.queryByRole('button', { name: 'حدّث الآن' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'لاحقًا' })).not.toBeInTheDocument()
  })

  it('reveals the prompt when a new worker finishes installing', async () => {
    const installingWorker = createWorker('installing')
    const fixture = installServiceWorker({
      controlled: true,
      waiting: false,
      installing: installingWorker.worker,
    })

    render(<SwRegister />)

    await waitFor(() => expect(fixture.container.register).toHaveBeenCalledOnce())
    fixture.registration.setWaiting(installingWorker.worker)
    fixture.registration.registration.dispatchEvent(new Event('updatefound'))
    installingWorker.setState('installed')

    expect(await screen.findByRole('button', { name: 'حدّث الآن' })).toBeInTheDocument()
  })

  it('does not show an update prompt during the first uncontrolled installation', async () => {
    const fixture = installServiceWorker({ controlled: false, waiting: true })

    render(<SwRegister />)

    await waitFor(() => expect(fixture.container.register).toHaveBeenCalledOnce())

    expect(screen.queryByRole('button', { name: 'حدّث الآن' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'لاحقًا' })).not.toBeInTheDocument()
  })
})
