import { beforeEach, describe, expect, it, vi } from 'vitest'

const {
  requireMerchantBusinessMock,
  checkRateLimitMock,
  getClientIpMock,
  createServiceClientMock,
  uploadImageMock,
  deleteImageMock,
  revalidatePathMock,
  revalidateTagMock,
} = vi.hoisted(() => ({
  requireMerchantBusinessMock: vi.fn(),
  checkRateLimitMock: vi.fn(),
  getClientIpMock: vi.fn(),
  createServiceClientMock: vi.fn(),
  uploadImageMock: vi.fn(),
  deleteImageMock: vi.fn(),
  revalidatePathMock: vi.fn(),
  revalidateTagMock: vi.fn(),
}))

vi.mock('@/lib/auth/merchant', () => ({
  requireMerchantBusiness: requireMerchantBusinessMock,
}))
vi.mock('@/lib/supabase/service', () => ({
  createServiceClient: createServiceClientMock,
}))
vi.mock('@/lib/cloudinary', () => ({
  uploadImage: uploadImageMock,
  deleteImage: deleteImageMock,
}))
vi.mock('@/lib/rate-limit', () => ({
  strictLimiter: {},
  checkRateLimit: checkRateLimitMock,
  getClientIp: getClientIpMock,
}))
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
  lookupCount?: number | null
  updateError?: { message: string; code?: string } | null
  updateResult?: { id: string } | null
  insertError?: { message: string; code?: string } | null
  insertResult?: { id: string } | null
  cleanupError?: { message: string } | null
  confirmationResult?: { id: string } | null
  confirmationError?: { message: string } | null
} = {}) {
  const lookupError = options.lookupError ?? null
  const existingMedia = options.existingMedia ?? [
    { id: 'canonical-media', storage_path: EXISTING_URL },
    { id: 'duplicate-media', storage_path: EXISTING_URL },
  ]
  const resolvedLookupCount = options.lookupCount === undefined ? existingMedia.length : options.lookupCount
  const updateError = options.updateError ?? null
  const updateResult = options.updateResult === undefined
    ? updateError ? null : { id: 'canonical-media' }
    : options.updateResult
  const insertError = options.insertError ?? null
  const insertResult = options.insertResult === undefined
    ? insertError ? null : { id: 'inserted-media' }
    : options.insertResult
  const cleanupError = options.cleanupError ?? null
  const confirmationResult = options.confirmationResult ?? null
  const confirmationError = options.confirmationError ?? null
  const confirmationNeeded = Boolean(
    updateError || options.updateResult === null || insertError || options.insertResult === null,
  )

  const orderCalls: string[] = []
  const updateFilters: Array<[string, unknown]> = []
  const confirmationFilters: Array<[string, unknown]> = []
  const lookupQuery = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockImplementation((column: string) => {
      orderCalls.push(column)
      return lookupQuery
    }),
    limit: vi.fn().mockResolvedValue({
      data: existingMedia,
      count: resolvedLookupCount,
      error: lookupError,
    }),
  }
  const updateQuery = {
    update: vi.fn().mockReturnThis(),
    eq: vi.fn().mockImplementation((column: string, value: unknown) => {
      updateFilters.push([column, value])
      return updateQuery
    }),
    select: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockResolvedValue({ data: updateResult, error: updateError }),
  }
  const insertQuery = {
    insert: vi.fn().mockReturnThis(),
    select: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockResolvedValue({ data: insertResult, error: insertError }),
  }
  const duplicateDeleteQuery = {
    delete: vi.fn().mockReturnThis(),
    in: vi.fn().mockResolvedValue({ error: cleanupError }),
  }
  const confirmationQuery = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockImplementation((column: string, value: unknown) => {
      confirmationFilters.push([column, value])
      return confirmationQuery
    }),
    maybeSingle: vi.fn().mockResolvedValue({ data: confirmationResult, error: confirmationError }),
  }

  const mediaQueries: unknown[] = [lookupQuery]
  mediaQueries.push(existingMedia.length > 0 ? updateQuery : insertQuery)
  if (confirmationNeeded) mediaQueries.push(confirmationQuery)
  if (existingMedia.length > 1) mediaQueries.push(duplicateDeleteQuery)
  const admin = {
    from: vi.fn().mockImplementation(() => mediaQueries.shift() ?? duplicateDeleteQuery),
  }

  requireMerchantBusinessMock.mockResolvedValue({
    ok: true,
    userId: '22222222-2222-4222-8222-222222222222',
    biz: { id: BUSINESS_ID, slug: 'test-business' },
  })
  checkRateLimitMock.mockResolvedValue({ ok: true })
  getClientIpMock.mockResolvedValue('203.0.113.10')
  createServiceClientMock.mockReturnValue(admin)
  uploadImageMock.mockResolvedValue({ ok: true, url: UPLOAD_URL })
  deleteImageMock.mockResolvedValue({ ok: true })

  return {
    admin,
    lookupQuery,
    updateQuery,
    insertQuery,
    duplicateDeleteQuery,
    confirmationQuery,
    confirmationFilters,
    updateFilters,
    orderCalls,
  }
}
function makeRequest(headers = new Headers()) {
  const form = new FormData()
  form.set('file', new File([new Uint8Array([1, 2, 3])], 'logo.png', { type: 'image/png' }))
  form.set('category', 'logo')

  // Keep File and instanceof checks inside the same jsdom test realm.
  return {
    headers,
    formData: vi.fn().mockResolvedValue(form),
  } as unknown as Parameters<typeof POST>[0]
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('POST /api/merchant/upload-business-image', () => {
  it('keeps the persisted upload when secondary duplicate cleanup fails', async () => {
    const state = setup({ cleanupError: { message: 'cleanup unavailable' } })
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined)

    const response = await POST(makeRequest())
    const payload = await response.json()

    expect(response.status).toBe(200)
    expect(payload).toMatchObject({
      ok: true,
      url: UPLOAD_URL,
      mediaId: 'canonical-media',
      category: 'logo',
      duplicateCleanupPending: true,
    })
    expect(state.orderCalls).toEqual(['sort_order', 'created_at', 'id'])
    expect(state.updateFilters).toContainEqual(['business_id', BUSINESS_ID])
    expect(state.updateFilters).toContainEqual(['media_type', 'logo'])
    expect(state.updateFilters).toContainEqual(['storage_path', EXISTING_URL])
    expect(state.updateFilters).toContainEqual(['is_published', true])
    expect(state.duplicateDeleteQuery.in).toHaveBeenCalledWith('id', ['duplicate-media'])
    expect(deleteImageMock).not.toHaveBeenCalled()
    expect(log).toHaveBeenCalledWith(
      '[image-upload] duplicate media cleanup failed after successful upload',
    )
  })

  it('deletes the new upload when the canonical database update fails', async () => {
    const state = setup({ updateError: { message: 'database unavailable' } })
    const response = await POST(makeRequest())

    expect(response.status).toBe(500)
    expect(deleteImageMock).toHaveBeenCalledWith(UPLOAD_URL)
    expect(state.duplicateDeleteQuery.in).not.toHaveBeenCalled()
  })

  it('does not report duplicate cleanup pending when cleanup succeeds', async () => {
    setup()
    const response = await POST(makeRequest())
    const payload = await response.json()

    expect(response.status).toBe(200)
    expect(payload.duplicateCleanupPending).toBe(false)
    expect(deleteImageMock).not.toHaveBeenCalled()
  })
  it('refuses a truncated duplicate lookup before changing any media row', async () => {
    const rows = Array.from({ length: 1000 }, (_, index) => ({
      id: `media-${index + 1}`,
      storage_path: EXISTING_URL,
    }))
    const state = setup({ existingMedia: rows, lookupCount: 1001 })
    const response = await POST(makeRequest())
    const payload = await response.json()

    expect(response.status).toBe(409)
    expect(payload.ok).toBe(false)
    expect(state.lookupQuery.select).toHaveBeenCalledWith(
      'id, storage_path, created_at, sort_order, is_published',
      { count: 'exact' },
    )
    expect(state.lookupQuery.limit).toHaveBeenCalledWith(1000)
    expect(state.updateQuery.update).not.toHaveBeenCalled()
    expect(state.duplicateDeleteQuery.delete).not.toHaveBeenCalled()
    expect(deleteImageMock).toHaveBeenCalledWith(UPLOAD_URL)
  })

  it('fails closed when the exact count is unavailable', async () => {
    const state = setup({ lookupCount: null })
    const response = await POST(makeRequest())

    expect(response.status).toBe(503)
    expect(state.updateQuery.update).not.toHaveBeenCalled()
    expect(state.duplicateDeleteQuery.delete).not.toHaveBeenCalled()
    expect(deleteImageMock).toHaveBeenCalledWith(UPLOAD_URL)
  })

  it('processes a complete batch at the configured safety limit', async () => {
    const rows = Array.from({ length: 1000 }, (_, index) => ({
      id: `media-${index + 1}`,
      storage_path: EXISTING_URL,
    }))
    const state = setup({ existingMedia: rows, lookupCount: 1000 })
    const response = await POST(makeRequest())

    expect(response.status).toBe(200)
    expect(state.duplicateDeleteQuery.in).toHaveBeenCalledOnce()
    expect(state.duplicateDeleteQuery.in.mock.calls[0]?.[1]).toHaveLength(999)
    expect(state.updateQuery.update).toHaveBeenCalledOnce()
    expect(deleteImageMock).not.toHaveBeenCalled()
  })
  it('keeps an ambiguously persisted merchant update when exact read-back confirms the reference', async () => {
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

  it('retains the merchant upload when exact persistence confirmation is unavailable', async () => {
    const state = setup({
      updateError: { message: 'connection interrupted' },
      confirmationError: { message: 'database unavailable' },
    })
    const response = await POST(makeRequest())

    expect(response.status).toBe(503)
    expect(deleteImageMock).not.toHaveBeenCalled()
  })

  it('cleans the merchant upload only after a successful read proves it is unreferenced', async () => {
    const state = setup({ updateResult: null })
    const response = await POST(makeRequest())

    expect(response.status).toBe(409)
    expect(state.confirmationFilters).toContainEqual(['storage_path', UPLOAD_URL])
    expect(deleteImageMock).toHaveBeenCalledWith(UPLOAD_URL)
  })

  it('confirms an ambiguous initial merchant insert before preserving its upload', async () => {
    const state = setup({
      existingMedia: [],
      lookupCount: 0,
      insertError: { message: 'connection interrupted' },
      confirmationResult: { id: 'inserted-media' },
    })
    const response = await POST(makeRequest())
    const payload = await response.json()

    expect(response.status).toBe(200)
    expect(payload).toMatchObject({ ok: true, mediaId: 'inserted-media' })
    expect(deleteImageMock).not.toHaveBeenCalled()
  })

  it('maps a confirmed unique-index race on the first merchant image insert to 409', async () => {
    const state = setup({
      existingMedia: [],
      lookupCount: 0,
      insertError: { message: 'duplicate key value violates unique constraint "business_media_one_published_primary_per_business"', code: '23505' },
    })
    const response = await POST(makeRequest())

    expect(response.status).toBe(409)
    expect(state.confirmationFilters).toContainEqual(['business_id', BUSINESS_ID])
    expect(state.confirmationFilters).toContainEqual(['storage_path', UPLOAD_URL])
    expect(deleteImageMock).toHaveBeenCalledWith(UPLOAD_URL)
  })

  it('retains the losing merchant upload when a unique conflict cannot be verified', async () => {
    const state = setup({
      existingMedia: [],
      lookupCount: 0,
      insertError: { message: 'duplicate key value violates unique constraint "business_media_one_published_primary_per_business"', code: '23505' },
      confirmationError: { message: 'read after write unavailable' },
    })
    const response = await POST(makeRequest())

    expect(response.status).toBe(503)
    expect(state.confirmationFilters).toContainEqual(['storage_path', UPLOAD_URL])
    expect(deleteImageMock).not.toHaveBeenCalled()
  })

  it('treats a unique-conflict merchant insert as saved when exact read-back finds its URL', async () => {
    const state = setup({
      existingMedia: [],
      lookupCount: 0,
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
      lookupCount: 0,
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
    form.set('category', 'cover')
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
