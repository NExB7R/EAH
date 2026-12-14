import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const {
  createClientMock,
  checkRateLimitMock,
  uploadImageMock,
  deleteImageMock,
  revalidatePathMock,
  revalidateTagMock,
  logUserEventMock,
} = vi.hoisted(() => ({
  createClientMock: vi.fn(),
  checkRateLimitMock: vi.fn(),
  uploadImageMock: vi.fn(),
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
  uploadImage: uploadImageMock,
  deleteImage: deleteImageMock,
}))
vi.mock('next/cache', () => ({
  revalidatePath: revalidatePathMock,
  revalidateTag: revalidateTagMock,
}))
vi.mock('@/lib/audit/user-event', () => ({ logUserEvent: logUserEventMock }))

import { DELETE, POST } from './route'

const USER_ID = '11111111-1111-4111-8111-111111111111'
const AVATAR_URL =
  'https://res.cloudinary.com/eah/image/upload/v123/eah/avatars/user-avatar.webp'
const NEW_AVATAR_URL =
  'https://res.cloudinary.com/eah/image/upload/v456/eah/avatars/new-avatar.webp'

type SetupOptions = {
  avatarUrl?: string | null
  profileReadError?: { message: string } | null
  confirmationResult?: { id: string } | null
  confirmationError?: { message: string } | null
  updateError?: { message: string } | null
  updateResult?: { id: string } | null
  detached?: { id: string } | null
  deleteResult?: { ok: boolean; error?: string }
  uploadResult?: { ok: true; url: string } | { ok: false; error: string }
}

function setup(options: SetupOptions = {}) {
  const avatarUrl = options.avatarUrl === undefined ? AVATAR_URL : options.avatarUrl
  const profileReadError = options.profileReadError ?? null
  const confirmationResult = options.confirmationResult ?? null
  const confirmationError = options.confirmationError ?? null
  const updateError = options.updateError ?? null
  const detached = options.detached === undefined ? { id: USER_ID } : options.detached
  const updateResult = options.updateResult === undefined ? detached : options.updateResult
  const deleteResult = options.deleteResult ?? { ok: true }
  const uploadResult = options.uploadResult ?? { ok: true, url: NEW_AVATAR_URL }

  const operations: string[] = []
  const profileReadCalls = { count: 0 }
  const updateFilters: Array<[string, string, unknown]> = []

  const profileReadQuery = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockImplementation(async () => {
      profileReadCalls.count += 1
      operations.push(
        profileReadCalls.count === 1 ? 'database-read-complete' : 'database-confirmation-complete',
      )
      if (profileReadCalls.count === 1) {
        return { data: { avatar_url: avatarUrl }, error: profileReadError }
      }
      return { data: confirmationResult, error: confirmationError }
    }),
  }

  const updateQuery = {
    eq: vi.fn().mockImplementation((column: string, value: unknown) => {
      updateFilters.push(['eq', column, value])
      return updateQuery
    }),
    is: vi.fn().mockImplementation((column: string, value: unknown) => {
      updateFilters.push(['is', column, value])
      return updateQuery
    }),
    select: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockImplementation(async () => {
      operations.push('database-update-complete')
      return { data: updateResult, error: updateError }
    }),
  }

  const from = vi.fn().mockImplementation(() => ({
    select: vi.fn().mockImplementation(() => profileReadQuery),
    update: vi.fn().mockImplementation(() => {
      operations.push('database-update-start')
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
  uploadImageMock.mockImplementation(async () => {
    operations.push('provider-upload')
    return uploadResult
  })
  deleteImageMock.mockImplementation(async () => {
    operations.push('provider-delete')
    return deleteResult
  })
  logUserEventMock.mockResolvedValue(undefined)

  return { operations, updateFilters }
}

function makePostRequest() {
  const form = new FormData()
  form.set('file', new File([new Uint8Array([1, 2, 3])], 'avatar.png', { type: 'image/png' }))
  return {
    headers: new Headers(),
    formData: vi.fn().mockResolvedValue(form),
  } as unknown as Parameters<typeof POST>[0]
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
      'database-read-complete',
      'database-update-start',
      'database-update-complete',
      'provider-delete',
    ])
    expect(state.updateFilters).toContainEqual(['eq', 'id', USER_ID])
    expect(state.updateFilters).toContainEqual(['eq', 'avatar_url', AVATAR_URL])
    expect(deleteImageMock).toHaveBeenCalledWith(AVATAR_URL)
  })

  it('does not delete the provider object when the database detach fails', async () => {
    const state = setup({ updateError: { message: 'database unavailable' } })
    const response = await DELETE()
    expect(response.status).toBe(500)
    expect(deleteImageMock).not.toHaveBeenCalled()
    expect(state.operations).toEqual([
      'database-read-complete',
      'database-update-start',
      'database-update-complete',
    ])
  })

  it('does not delete a newly replaced avatar when the conditional detach matches no row', async () => {
    const state = setup({ detached: null })
    const response = await DELETE()
    expect(response.status).toBe(409)
    expect(deleteImageMock).not.toHaveBeenCalled()
    expect(state.operations).toEqual([
      'database-read-complete',
      'database-update-start',
      'database-update-complete',
    ])
  })

  it('keeps the avatar detached if provider deletion fails', async () => {
    const state = setup({ deleteResult: { ok: false, error: 'provider unavailable' } })
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const response = await DELETE()
    expect(response.status).toBe(200)
    expect(state.operations).toEqual([
      'database-read-complete',
      'database-update-start',
      'database-update-complete',
      'provider-delete',
    ])
    expect(log).toHaveBeenCalledWith('[avatar-delete] detached image cleanup failed')
  })

  it('does not call the provider when the profile has no current avatar', async () => {
    const state = setup({ avatarUrl: null })
    const response = await DELETE()
    expect(response.status).toBe(200)
    expect(deleteImageMock).not.toHaveBeenCalled()
    expect(state.operations).toEqual(['database-read-complete'])
  })
})

describe('POST /api/upload/avatar', () => {
  it('updates only the avatar URL that was read before upload', async () => {
    const state = setup({ avatarUrl: AVATAR_URL })
    const response = await POST(makePostRequest())
    const payload = await response.json()

    expect(response.status).toBe(200)
    expect(payload.ok).toBe(true)
    expect(state.updateFilters).toContainEqual(['eq', 'id', USER_ID])
    expect(state.updateFilters).toContainEqual(['eq', 'avatar_url', AVATAR_URL])
    expect(state.operations).toEqual([
      'database-read-complete',
      'provider-upload',
      'database-update-start',
      'database-update-complete',
    ])
    expect(deleteImageMock).not.toHaveBeenCalled()
  })

  it('cleans up a new upload when the database confirms it was not saved', async () => {
    const state = setup({ updateError: { message: 'database unavailable' } })
    const response = await POST(makePostRequest())

    expect(response.status).toBe(500)
    expect(deleteImageMock).toHaveBeenCalledWith(NEW_AVATAR_URL)
    expect(state.operations).toEqual([
      'database-read-complete',
      'provider-upload',
      'database-update-start',
      'database-update-complete',
      'database-confirmation-complete',
      'provider-delete',
    ])
  })

  it('returns conflict and cleans up the new object when another upload changed the avatar first', async () => {
    const state = setup({ updateResult: null })
    const response = await POST(makePostRequest())

    expect(response.status).toBe(409)
    expect(deleteImageMock).toHaveBeenCalledWith(NEW_AVATAR_URL)
    expect(state.updateFilters).toContainEqual(['eq', 'avatar_url', AVATAR_URL])
  })

  it('treats an ambiguous write as successful when a follow-up read confirms the new URL', async () => {
    const state = setup({
      updateError: { message: 'connection interrupted' },
      confirmationResult: { id: USER_ID },
    })
    const response = await POST(makePostRequest())

    expect(response.status).toBe(200)
    expect(deleteImageMock).not.toHaveBeenCalled()
    expect(state.operations).toContain('database-confirmation-complete')
  })

  it('does not delete a possibly referenced upload when confirmation itself fails', async () => {
    const state = setup({
      updateError: { message: 'connection interrupted' },
      confirmationError: { message: 'read unavailable' },
    })
    const response = await POST(makePostRequest())

    expect(response.status).toBe(503)
    expect(deleteImageMock).not.toHaveBeenCalled()
    expect(state.operations).not.toContain('provider-delete')
  })

  it('uses IS NULL for compare-and-set when no avatar existed', async () => {
    const state = setup({ avatarUrl: null })
    const response = await POST(makePostRequest())

    expect(response.status).toBe(200)
    expect(state.updateFilters).toContainEqual(['is', 'avatar_url', null])
  })

  it('does not upload when the current profile reference cannot be read', async () => {
    const state = setup({ profileReadError: { message: 'read failed' } })
    const response = await POST(makePostRequest())

    expect(response.status).toBe(500)
    expect(uploadImageMock).not.toHaveBeenCalled()
    expect(state.operations).toEqual(['database-read-complete'])
  })
})

