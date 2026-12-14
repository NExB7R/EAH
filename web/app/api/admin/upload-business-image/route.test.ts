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
const UPLOAD_URL =
  'https://res.cloudinary.com/eah/image/upload/v123/eah/businesses/test/logo.webp'

function setup({
  lookupError = null as { message: string } | null,
  existingMedia = [{ id: 'canonical-media' }, { id: 'duplicate-media' }],
  cleanupError = null as { message: string } | null,
  updateError = null as { message: string } | null,
}: {
  lookupError?: { message: string } | null
  existingMedia?: Array<{ id: string }>
  cleanupError?: { message: string } | null
  updateError?: { message: string } | null
} = {}) {
  const mediaOrder: string[] = []
  const mediaFilters: Array<[string, unknown]> = []
  const updateFilters: Array<[string, unknown]> = []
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
    limit: vi.fn().mockResolvedValue({ data: existingMedia, error: lookupError }),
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
    single: vi.fn().mockResolvedValue({
      data: updateError ? null : { id: 'canonical-media' },
      error: updateError,
    }),
  }

  let fromCount = 0
  const admin = {
    from: vi.fn().mockImplementation((table: string) => {
      fromCount += 1
      if (table === 'businesses') return businessLookup
      if (fromCount === 2) return mediaLookup
      if (fromCount === 3) return duplicateDelete
      return primaryUpdate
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

  return { mediaOrder, mediaFilters, updateFilters, duplicateDelete, primaryUpdate, admin }
}

function makeRequest() {
  const form = new FormData()
  form.set('file', new File([new Uint8Array([1, 2, 3])], 'logo.png', { type: 'image/png' }))
  form.set('category', 'logo')
  form.set('businessId', BUSINESS_ID)
  return {
    headers: new Headers(),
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
    expect(deleteImageMock).not.toHaveBeenCalled()
  })
})
