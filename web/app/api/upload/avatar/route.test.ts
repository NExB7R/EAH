import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const {
  createClientMock,
  checkRateLimitMock,
  deleteImageMock,
  revalidatePathMock,
  revalidateTagMock,
  logUserEventMock,
} = vi.hoisted(() => ({
  createClientMock: vi.fn(),
  checkRateLimitMock: vi.fn(),
  deleteImageMock: vi.fn(),
  revalidatePathMock: vi.fn(),
  revalidateTagMock: vi.fn(),
  logUserEventMock: vi.fn(),
}))

vi.mock('@/lib/supabase/server', () => ({ createClient: createClientMock }))
vi.mock('@/lib/rate-limit', () => ({
  strictLimiter: {},
  checkRateLimit: checkRateLimitMock,
}))
vi.mock('@/lib/cloudinary', () => ({
  uploadImage: vi.fn(),
  deleteImage: deleteImageMock,
}))
vi.mock('next/cache', () => ({
  revalidatePath: revalidatePathMock,
  revalidateTag: revalidateTagMock,
}))
vi.mock('@/lib/audit/user-event', () => ({ logUserEvent: logUserEventMock }))

import { DELETE } from './route'

const USER_ID = '11111111-1111-4111-8111-111111111111'
const AVATAR_URL =
  'https://res.cloudinary.com/eah/image/upload/v123/eah/avatars/user-avatar.webp'

function setup({
  avatarUrl = AVATAR_URL as string | null,
  updateError = null as { message: string } | null,
  detached = { id: USER_ID } as { id: string } | null,
  deleteResult = { ok: true } as { ok: boolean; error?: string },
} = {}) {
  const operations: string[] = []
  const profileRead = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockResolvedValue({
      data: avatarUrl === null ? null : { avatar_url: avatarUrl },
      error: null,
    }),
  }
  const updateQuery = {
    eq: vi.fn().mockReturnThis(),
    select: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockImplementation(async () => {
      operations.push('database-detach-complete')
      return { data: detached, error: updateError }
    }),
  }
  const from = vi.fn().mockImplementation(() => ({
    select: vi.fn().mockImplementation(() => profileRead),
    update: vi.fn().mockImplementation(() => {
      operations.push('database-detach-start')
      return updateQuery
    }),
  }))
  const getUser = vi.fn().mockResolvedValue({
    data: { user: { id: USER_ID, is_anonymous: false } },
  })

  createClientMock.mockResolvedValue({
    auth: { getUser },
    from,
  })
  checkRateLimitMock.mockResolvedValue({ ok: true })
  deleteImageMock.mockImplementation(async () => {
    operations.push('provider-delete')
    return deleteResult
  })
  logUserEventMock.mockResolvedValue(undefined)

  return { operations, from, profileRead, updateQuery }
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.stubEnv('NODE_ENV', 'test')
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

describe('DELETE /api/upload/avatar', () => {
  it('detaches the exact avatar reference before asking the provider to delete it', async () => {
    const state = setup()
    const response = await DELETE()

    expect(response.status).toBe(200)
    expect(state.operations).toEqual([
      'database-detach-start',
      'database-detach-complete',
      'provider-delete',
    ])
    expect(state.updateQuery.eq).toHaveBeenNthCalledWith(1, 'id', USER_ID)
    expect(state.updateQuery.eq).toHaveBeenNthCalledWith(2, 'avatar_url', AVATAR_URL)
    expect(deleteImageMock).toHaveBeenCalledWith(AVATAR_URL)
  })

  it('does not delete the provider object when the database detach fails', async () => {
    const state = setup({ updateError: { message: 'database unavailable' } })
    const response = await DELETE()

    expect(response.status).toBe(500)
    expect(deleteImageMock).not.toHaveBeenCalled()
    expect(state.operations).toEqual(['database-detach-start', 'database-detach-complete'])
  })

  it('does not delete a newly replaced avatar when the conditional detach matches no row', async () => {
    const state = setup({ detached: null })
    const response = await DELETE()

    expect(response.status).toBe(409)
    expect(deleteImageMock).not.toHaveBeenCalled()
    expect(state.operations).toEqual(['database-detach-start', 'database-detach-complete'])
  })

  it('keeps the avatar detached if provider deletion fails', async () => {
    const state = setup({ deleteResult: { ok: false, error: 'provider unavailable' } })
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const response = await DELETE()

    expect(response.status).toBe(200)
    expect(state.operations).toEqual([
      'database-detach-start',
      'database-detach-complete',
      'provider-delete',
    ])
    expect(log).toHaveBeenCalledWith('[avatar-delete] detached image cleanup failed')
  })

  it('does not call the provider when the profile has no current avatar', async () => {
    const state = setup({ avatarUrl: null })
    const response = await DELETE()

    expect(response.status).toBe(200)
    expect(deleteImageMock).not.toHaveBeenCalled()
    expect(state.operations).toEqual([])
  })
})
