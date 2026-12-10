import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  isBusinessOwnerLinkRuntimeMarkerReady,
  isBusinessOwnerLinkRuntimeReady,
} from './business-owner-runtime'

const { createServiceClientMock, requireAdminMock } = vi.hoisted(() => ({
  createServiceClientMock: vi.fn(),
  requireAdminMock: vi.fn(),
}))

vi.mock('server-only', () => ({}))
vi.mock('@/lib/auth/admin', () => ({
  requireAdmin: requireAdminMock,
}))
vi.mock('@/lib/supabase/service', () => ({
  createServiceClient: createServiceClientMock,
}))

const readyMarker = {
  enabled: true,
  legacy_owner_trial_trigger_removed: true,
  version: 1,
}

function setupRuntime({
  value = readyMarker,
  error = null,
  reject = false,
}: {
  value?: unknown
  error?: { message: string } | null
  reject?: boolean
} = {}) {
  const maybeSingle = reject
    ? vi.fn().mockRejectedValue(new Error('settings lookup unavailable'))
    : vi.fn().mockResolvedValue({ data: { value }, error })
  const eq = vi.fn().mockReturnValue({ maybeSingle })
  const select = vi.fn().mockReturnValue({ eq })
  const from = vi.fn().mockReturnValue({ select })
  const service = { from }
  createServiceClientMock.mockReturnValue(service)
  return { service, from, select, eq, maybeSingle }
}

describe('business owner-link runtime marker', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    requireAdminMock.mockResolvedValue({ ok: true, userId: 'admin-id' })
  })

  it('accepts only the exact enabled marker after legacy trigger removal', () => {
    expect(isBusinessOwnerLinkRuntimeMarkerReady(readyMarker)).toBe(true)
  })

  it.each([
    null,
    undefined,
    [],
    'enabled',
    {},
    { enabled: false, legacy_owner_trial_trigger_removed: true, version: 1 },
    { enabled: true, version: 1 },
    { enabled: true, legacy_owner_trial_trigger_removed: false, version: 1 },
    { enabled: true, legacy_owner_trial_trigger_removed: true, version: 2 },
  ])('rejects missing, malformed, or incomplete marker: %j', (value) => {
    expect(isBusinessOwnerLinkRuntimeMarkerReady(value)).toBe(false)
  })

  it('reads only the dedicated runtime marker from app_settings', async () => {
    const { service, from, select, eq, maybeSingle } = setupRuntime()

    await expect(isBusinessOwnerLinkRuntimeReady()).resolves.toBe(true)
    expect(createServiceClientMock).toHaveBeenCalledOnce()
    expect(from).toHaveBeenCalledWith('app_settings')
    expect(select).toHaveBeenCalledWith('value')
    expect(eq).toHaveBeenCalledWith('key', 'business_owner_link_runtime')
    expect(maybeSingle).toHaveBeenCalledOnce()
    expect(service).toBeDefined()
  })

  it('fails closed when the marker is absent or invalid', async () => {
    setupRuntime({ value: null })
    await expect(isBusinessOwnerLinkRuntimeReady()).resolves.toBe(false)

    setupRuntime({ value: { enabled: true, atomic_rpc_version: 3 } })
    await expect(isBusinessOwnerLinkRuntimeReady()).resolves.toBe(false)
  })

  it('fails closed when the database read errors or rejects', async () => {
    setupRuntime({ error: { message: 'permission denied' } })
    await expect(isBusinessOwnerLinkRuntimeReady()).resolves.toBe(false)

    setupRuntime({ reject: true })
    await expect(isBusinessOwnerLinkRuntimeReady()).resolves.toBe(false)
  })


  it('does not construct a service client when the caller is not an admin', async () => {
    requireAdminMock.mockResolvedValue({ ok: false })
    await expect(isBusinessOwnerLinkRuntimeReady()).resolves.toBe(false)
    expect(createServiceClientMock).not.toHaveBeenCalled()
  })

  it('fails closed when the service client cannot be created', async () => {
    createServiceClientMock.mockImplementation(() => {
      throw new Error('service role unavailable')
    })
    await expect(isBusinessOwnerLinkRuntimeReady()).resolves.toBe(false)
  })
})
