import { describe, expect, it, vi } from 'vitest'
import { getTwoFactorState } from './two-factor'

const { createClientMock, createServiceClientMock } = vi.hoisted(() => ({
  createClientMock: vi.fn(),
  createServiceClientMock: vi.fn(),
}))

vi.mock('server-only', () => ({}))
vi.mock('@/lib/supabase/server', () => ({
  createClient: createClientMock,
}))
vi.mock('@/lib/supabase/service', () => ({
  createServiceClient: createServiceClientMock,
}))

describe('getTwoFactorState', () => {
  it('keeps the unsupported feature disabled without probing the ungranted table', async () => {
    await expect(getTwoFactorState('user-1')).resolves.toEqual({ enabled: false })

    expect(createClientMock).not.toHaveBeenCalled()
    expect(createServiceClientMock).not.toHaveBeenCalled()
  })

  it('does not reveal or query private state for any supplied account identifier', async () => {
    await expect(getTwoFactorState('another-user')).resolves.toEqual({ enabled: false })

    expect(createClientMock).not.toHaveBeenCalled()
    expect(createServiceClientMock).not.toHaveBeenCalled()
  })
})
