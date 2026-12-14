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
const UPLOAD_URL =
  'https://res.cloudinary.com/eah/image/upload/v123/eah/businesses/test/logo.webp'

function setup({
  lookupError = null as { message: string } | null,
  existingMedia = [{ id: 'canonical-media' }, { id: 'duplicate-media' }],
  lookupCount,
  updateError = null as { message: string } | null,
  cleanupError = null as { message: string } | null,
}: {
  lookupError?: { message: string } | null
  existingMedia?: Array<{ id: string }>
  lookupCount?: number | null
  updateError?: { message: string } | null
  cleanupError?: { message: string } | null
} = {}) {
  const orderCalls: string[] = []
  const resolvedLookupCount = lookupCount === undefined ? existingMedia.length : lookupCount
  const lookupQuery = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockImplementation((column: string) => {
      orderCalls.push(column)
      return lookupQuery
    }),
    limit: vi.fn().mockResolvedValue({ data: existingMedia, count: resolvedLookupCount, error: lookupError }),
  }
  const updateQuery = {
    update: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    select: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({
      data: updateError ? null : { id: 'canonical-media' },
      error: updateError,
    }),
  }
  const duplicateDeleteQuery = {
    delete: vi.fn().mockReturnThis(),
    in: vi.fn().mockResolvedValue({ error: cleanupError }),
  }
  let fromCount = 0
  const admin = {
    from: vi.fn().mockImplementation(() => {
      fromCount += 1
      if (fromCount === 1) return lookupQuery
      if (fromCount === 2) return updateQuery
      return duplicateDeleteQuery
    }),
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

  return { admin, lookupQuery, updateQuery, duplicateDeleteQuery, orderCalls }
}

function makeRequest() {
  const form = new FormData()
  form.set('file', new File([new Uint8Array([1, 2, 3])], 'logo.png', { type: 'image/png' }))
  form.set('category', 'logo')

  // Keep File and instanceof checks inside the same jsdom test realm.
  return {
    headers: new Headers(),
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
    const rows = Array.from({ length: 1000 }, (_, index) => ({ id: `media-${index + 1}` }))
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
    const rows = Array.from({ length: 1000 }, (_, index) => ({ id: `media-${index + 1}` }))
    const state = setup({ existingMedia: rows, lookupCount: 1000 })
    const response = await POST(makeRequest())

    expect(response.status).toBe(200)
    expect(state.duplicateDeleteQuery.in).toHaveBeenCalledOnce()
    expect(state.duplicateDeleteQuery.in.mock.calls[0]?.[1]).toHaveLength(999)
    expect(state.updateQuery.update).toHaveBeenCalledOnce()
    expect(deleteImageMock).not.toHaveBeenCalled()
  })
})
