import { beforeEach, describe, expect, it, vi } from 'vitest'

const {
  requireAdminMock,
  checkRateLimitMock,
  createServiceClientMock,
  uploadImageMock,
  uploadRemoteImageMock,
  deleteImageMock,
  logAuditMock,
  revalidatePathMock,
  revalidateTagMock,
} = vi.hoisted(() => ({
  requireAdminMock: vi.fn(),
  checkRateLimitMock: vi.fn(),
  createServiceClientMock: vi.fn(),
  uploadImageMock: vi.fn(),
  uploadRemoteImageMock: vi.fn(),
  deleteImageMock: vi.fn(),
  logAuditMock: vi.fn(),
  revalidatePathMock: vi.fn(),
  revalidateTagMock: vi.fn(),
}))

vi.mock('@/lib/auth/admin', () => ({ requireAdmin: requireAdminMock }))
vi.mock('@/lib/supabase/service', () => ({ createServiceClient: createServiceClientMock }))
vi.mock('@/lib/cloudinary', () => ({
  uploadImage: uploadImageMock,
  uploadRemoteImage: uploadRemoteImageMock,
  deleteImage: deleteImageMock,
}))
vi.mock('@/lib/rate-limit', () => ({
  adminUploadLimiter: {},
  checkRateLimit: checkRateLimitMock,
}))
vi.mock('@/lib/logging/audit', () => ({ logAudit: logAuditMock }))
vi.mock('next/cache', () => ({
  revalidatePath: revalidatePathMock,
  revalidateTag: revalidateTagMock,
}))

import { POST } from './route'

const BUSINESS_ID = '11111111-1111-4111-8111-111111111111'
const EXISTING_URL =
  'https://res.cloudinary.com/eah/image/upload/v122/eah/businesses/test/old-logo.webp'
const UPLOAD_URL =
  'https://res.cloudinary.com/eah/image/upload/v123/eah/businesses/test/logo.webp'

function setup(options: {
  lookupError?: { message: string } | null
  existingMedia?: Array<{ id: string; storage_path: string }>
  mediaCount?: number | null
  cleanupError?: { message: string } | null
  updateError?: { message: string; code?: string } | null
  updateResult?: { id: string } | null
  insertError?: { message: string; code?: string } | null
  insertResult?: { id: string } | null
  confirmationResult?: { id: string } | null
  confirmationError?: { message: string } | null
} = {}) {
  const lookupError = options.lookupError ?? null
  const existingMedia = options.existingMedia ?? [
    { id: 'canonical-media', storage_path: EXISTING_URL },
    { id: 'duplicate-media', storage_path: EXISTING_URL },
  ]
  const resolvedMediaCount = options.mediaCount === undefined ? existingMedia.length : options.mediaCount
  const cleanupError = options.cleanupError ?? null
  const updateError = options.updateError ?? null
  const updateResult = options.updateResult === undefined
    ? updateError ? null : { id: 'canonical-media' }
    : options.updateResult
  const insertError = options.insertError ?? null
  const insertResult = options.insertResult === undefined
    ? insertError ? null : { id: 'inserted-media' }
    : options.insertResult
  const confirmationResult = options.confirmationResult ?? null
  const confirmationError = options.confirmationError ?? null

  const mediaOrder: string[] = []
  const mediaFilters: Array<[string, unknown]> = []
  const updateFilters: Array<[string, unknown]> = []
  const confirmationFilters: Array<[string, unknown]> = []
  const businessLookup = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockResolvedValue({
      data: { id: BUSINESS_ID, slug: 'test-business' },
      error: null,
    }),
  }
  const mediaLookup = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockImplementation((column: string, value: unknown) => {
      mediaFilters.push([column, value])
      return mediaLookup
    }),
    order: vi.fn().mockImplementation((column: string) => {
      mediaOrder.push(column)
      return mediaLookup
    }),
    limit: vi.fn().mockResolvedValue({
      data: existingMedia,
      count: resolvedMediaCount,
      error: lookupError,
    }),
  }
  const duplicateDelete = {
    delete: vi.fn().mockReturnThis(),
    in: vi.fn().mockResolvedValue({ error: cleanupError }),
  }
  const primaryUpdate = {
    update: vi.fn().mockReturnThis(),
    eq: vi.fn().mockImplementation((column: string, value: unknown) => {
      updateFilters.push([column, value])
      return primaryUpdate
    }),
    select: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockResolvedValue({ data: updateResult, error: updateError }),
  }
  const insertQuery = {
    insert: vi.fn().mockReturnThis(),
    select: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockResolvedValue({ data: insertResult, error: insertError }),
  }
  const confirmationQuery = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockImplementation((column: string, value: unknown) => {
      confirmationFilters.push([column, value])
      return confirmationQuery
    }),
    maybeSingle: vi.fn().mockResolvedValue({ data: confirmationResult, error: confirmationError }),
  }
  const mediaQueries: unknown[] = [mediaLookup]
  mediaQueries.push(existingMedia.length > 0 ? primaryUpdate : insertQuery)
  const confirmationNeeded = Boolean(
    updateError || options.updateResult === null || insertError || options.insertResult === null,
  )
  if (confirmationNeeded) mediaQueries.push(confirmationQuery)
  if (existingMedia.length > 1) mediaQueries.push(duplicateDelete)
  const admin = {
    from: vi.fn().mockImplementation((table: string) => {
      if (table === 'businesses') return businessLookup
      return mediaQueries.shift() ?? confirmationQuery
    }),
  }

  requireAdminMock.mockResolvedValue({
    ok: true,
    userId: '22222222-2222-4222-8222-222222222222',
  })
  checkRateLimitMock.mockResolvedValue({ ok: true })
  createServiceClientMock.mockReturnValue(admin)
  uploadImageMock.mockResolvedValue({ ok: true, url: UPLOAD_URL })
  uploadRemoteImageMock.mockResolvedValue({ ok: true, url: UPLOAD_URL })
  deleteImageMock.mockResolvedValue({ ok: true })
  logAuditMock.mockResolvedValue(undefined)

  return {
    mediaOrder,
    mediaFilters,
    updateFilters,
    confirmationFilters,
    mediaLookup,
    duplicateDelete,
    primaryUpdate,
    insertQuery,
    confirmationQuery,
    admin,
  }
}
function makeRequest(headers = new Headers()) {
  const form = new FormData()
  form.set('file', new File([new Uint8Array([1, 2, 3])], 'logo.png', { type: 'image/png' }))
  form.set('category', 'logo')
  form.set('businessId', BUSINESS_ID)
  return {
    headers,
    formData: vi.fn().mockResolvedValue(form),
    url: 'https://eah.test/api/admin/upload-business-image',
  } as unknown as Parameters<typeof POST>[0]
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('POST /api/admin/upload-business-image', () => {
  it('updates the same published canonical row used by the business image sync trigger', async () => {
    const state = setup()
    const response = await POST(makeRequest())
    const payload = await response.json()

    expect(response.status).toBe(200)
    expect(payload).toMatchObject({
      ok: true,
      url: UPLOAD_URL,
      mediaId: 'canonical-media',
      category: 'logo',
    })
    expect(state.mediaFilters).toContainEqual(['is_published', true])
    expect(state.mediaOrder).toEqual(['sort_order', 'created_at', 'id'])
    expect(state.duplicateDelete.in).toHaveBeenCalledWith('id', ['duplicate-media'])
    expect(state.updateFilters).toContainEqual(['id', 'canonical-media'])
    expect(state.updateFilters).toContainEqual(['business_id', BUSINESS_ID])
    expect(state.updateFilters).toContainEqual(['media_type', 'logo'])
    expect(state.updateFilters).toContainEqual(['storage_path', EXISTING_URL])
    expect(state.updateFilters).toContainEqual(['is_published', true])
    expect(deleteImageMock).not.toHaveBeenCalled()
  })
  it('refuses a truncated duplicate lookup before deleting or updating media rows', async () => {
    const rows = Array.from({ length: 1000 }, (_, index) => ({
      id: `media-${index + 1}`,
      storage_path: EXISTING_URL,
    }))
    const state = setup({ existingMedia: rows, mediaCount: 1001 })
    const response = await POST(makeRequest())
    const payload = await response.json()

    expect(response.status).toBe(409)
    expect(payload.error).toContain('لم يتم تغيير الصورة')
    expect(state.mediaLookup.select).toHaveBeenCalledWith(
      'id, storage_path, created_at, sort_order, is_published',
      { count: 'exact' },
    )
    expect(state.mediaLookup.limit).toHaveBeenCalledWith(1000)
    expect(state.duplicateDelete.delete).not.toHaveBeenCalled()
    expect(state.primaryUpdate.update).not.toHaveBeenCalled()
    expect(deleteImageMock).toHaveBeenCalledWith(UPLOAD_URL)
    expect(logAuditMock).not.toHaveBeenCalled()
  })

  it('fails closed when the canonical row count is unavailable', async () => {
    const state = setup({ mediaCount: null })
    const response = await POST(makeRequest())

    expect(response.status).toBe(503)
    expect(state.duplicateDelete.delete).not.toHaveBeenCalled()
    expect(state.primaryUpdate.update).not.toHaveBeenCalled()
    expect(deleteImageMock).toHaveBeenCalledWith(UPLOAD_URL)
  })

  it('processes a complete canonical media batch at the safety limit', async () => {
    const rows = Array.from({ length: 1000 }, (_, index) => ({
      id: `media-${index + 1}`,
      storage_path: EXISTING_URL,
    }))
    const state = setup({ existingMedia: rows, mediaCount: 1000 })
    const response = await POST(makeRequest())

    expect(response.status).toBe(200)
    expect(state.duplicateDelete.in).toHaveBeenCalledOnce()
    expect(state.duplicateDelete.in.mock.calls[0]?.[1]).toHaveLength(999)
    expect(state.primaryUpdate.update).toHaveBeenCalledOnce()
    expect(deleteImageMock).not.toHaveBeenCalled()
  })
  it('keeps an ambiguously persisted admin update when exact read-back confirms the reference', async () => {
    const state = setup({
      updateError: { message: 'connection interrupted' },
      confirmationResult: { id: 'canonical-media' },
    })
    const response = await POST(makeRequest())
    const payload = await response.json()

    expect(response.status).toBe(200)
    expect(payload).toMatchObject({ ok: true, mediaId: 'canonical-media', url: UPLOAD_URL })
    expect(state.confirmationFilters).toContainEqual(['business_id', BUSINESS_ID])
    expect(state.confirmationFilters).toContainEqual(['storage_path', UPLOAD_URL])
    expect(deleteImageMock).not.toHaveBeenCalled()
  })

  it('retains the admin upload when exact persistence confirmation is unavailable', async () => {
    const state = setup({
      updateError: { message: 'connection interrupted' },
      confirmationError: { message: 'database unavailable' },
    })
    const response = await POST(makeRequest())

    expect(response.status).toBe(503)
    expect(deleteImageMock).not.toHaveBeenCalled()
    expect(logAuditMock).not.toHaveBeenCalled()
  })

  it('cleans the admin upload only after a successful read proves it is unreferenced', async () => {
    const state = setup({ updateResult: null })
    const response = await POST(makeRequest())

    expect(response.status).toBe(409)
    expect(state.confirmationFilters).toContainEqual(['storage_path', UPLOAD_URL])
    expect(deleteImageMock).toHaveBeenCalledWith(UPLOAD_URL)
  })

  it('confirms an ambiguous initial admin insert before preserving its upload', async () => {
    const state = setup({
      existingMedia: [],
      mediaCount: 0,
      insertError: { message: 'connection interrupted' },
      confirmationResult: { id: 'inserted-media' },
    })
    const response = await POST(makeRequest())
    const payload = await response.json()

    expect(response.status).toBe(200)
    expect(payload).toMatchObject({ ok: true, mediaId: 'inserted-media' })
    expect(deleteImageMock).not.toHaveBeenCalled()
  })

  it('reports secondary duplicate cleanup as pending without undoing the saved image', async () => {
    const state = setup({ cleanupError: { message: 'cleanup unavailable' } })
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined)

    const response = await POST(makeRequest())
    const payload = await response.json()

    expect(response.status).toBe(200)
    expect(payload).toMatchObject({ ok: true, mediaId: 'canonical-media', duplicateCleanupPending: true })
    expect(state.primaryUpdate.update).toHaveBeenCalledOnce()
    expect(state.duplicateDelete.in).toHaveBeenCalledWith('id', ['duplicate-media'])
    expect(deleteImageMock).not.toHaveBeenCalled()
    expect(log).toHaveBeenCalledWith(
      '[image-upload] duplicate media cleanup failed after successful upload',
    )
  })

  it('maps a confirmed unique-index race on the first admin image insert to 409', async () => {
    const state = setup({
      existingMedia: [],
      mediaCount: 0,
      insertError: { message: 'duplicate key value violates unique constraint "business_media_one_published_primary_per_business"', code: '23505' },
    })
    const response = await POST(makeRequest())

    expect(response.status).toBe(409)
    expect(state.confirmationFilters).toContainEqual(['business_id', BUSINESS_ID])
    expect(state.confirmationFilters).toContainEqual(['storage_path', UPLOAD_URL])
    expect(deleteImageMock).toHaveBeenCalledWith(UPLOAD_URL)
    expect(logAuditMock).not.toHaveBeenCalled()
  })

  it('retains the losing admin upload when a unique conflict cannot be verified', async () => {
    const state = setup({
      existingMedia: [],
      mediaCount: 0,
      insertError: { message: 'duplicate key value violates unique constraint "business_media_one_published_primary_per_business"', code: '23505' },
      confirmationError: { message: 'read after write unavailable' },
    })
    const response = await POST(makeRequest())

    expect(response.status).toBe(503)
    expect(state.confirmationFilters).toContainEqual(['storage_path', UPLOAD_URL])
    expect(deleteImageMock).not.toHaveBeenCalled()
  })

  it('treats a unique-conflict insert as saved when exact read-back finds its URL', async () => {
    const state = setup({
      existingMedia: [],
      mediaCount: 0,
      insertError: { message: 'duplicate key value violates unique constraint "business_media_one_published_primary_per_business"', code: '23505' },
      confirmationResult: { id: 'persisted-media' },
    })
    const response = await POST(makeRequest())
    const payload = await response.json()

    expect(response.status).toBe(200)
    expect(payload).toMatchObject({ ok: true, mediaId: 'persisted-media' })
    expect(deleteImageMock).not.toHaveBeenCalled()
  })


  it('does not misclassify an unrelated unique violation as a primary-image conflict', async () => {
    const state = setup({
      existingMedia: [],
      mediaCount: 0,
      insertError: {
        message: 'duplicate key value violates unique constraint "businesses_slug_key"',
        code: '23505',
      },
    })
    const response = await POST(makeRequest())

    expect(response.status).toBe(500)
    expect(state.confirmationFilters).toContainEqual(['business_id', BUSINESS_ID])
    expect(state.confirmationFilters).toContainEqual(['storage_path', UPLOAD_URL])
    expect(deleteImageMock).toHaveBeenCalledWith(UPLOAD_URL)
  })

  it('rejects image files above the Vercel-safe compressed payload limit', async () => {
    const request = makeRequest()
    const form = new FormData()
    form.set('file', new File([new Uint8Array(4 * 1024 * 1024 + 1)], 'large.webp', { type: 'image/webp' }))
    form.set('category', 'logo')
    form.set('businessId', BUSINESS_ID)
    request.formData = vi.fn().mockResolvedValue(form)

    const response = await POST(request)
    expect(response.status).toBe(400)
    expect(uploadImageMock).not.toHaveBeenCalled()
  })

  it('rejects multipart requests above the Vercel-safe body budget', async () => {
    const request = makeRequest(
      new Headers({ 'content-length': String(4 * 1024 * 1024 + 256 * 1024 + 1) }),
    )
    const response = await POST(request)
    expect(response.status).toBe(413)
    expect(uploadImageMock).not.toHaveBeenCalled()
  })

})
