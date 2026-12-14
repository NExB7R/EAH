import { beforeEach, describe, expect, it, vi } from 'vitest'

const {
  requireAdminMock,
  checkRateLimitMock,
  createServiceClientMock,
  revalidatePathMock,
  revalidateTagMock,
} = vi.hoisted(() => ({
  requireAdminMock: vi.fn(),
  checkRateLimitMock: vi.fn(),
  createServiceClientMock: vi.fn(),
  revalidatePathMock: vi.fn(),
  revalidateTagMock: vi.fn(),
}))

vi.mock('@/lib/auth/admin', () => ({ requireAdmin: requireAdminMock }))
vi.mock('@/lib/supabase/service', () => ({ createServiceClient: createServiceClientMock }))
vi.mock('@/lib/cloudinary', () => ({
  uploadImage: vi.fn(),
  uploadRemoteImage: vi.fn(),
  deleteImage: vi.fn(),
}))
vi.mock('@/lib/rate-limit', () => ({
  adminUploadLimiter: {},
  checkRateLimit: checkRateLimitMock,
}))
vi.mock('@/lib/logging/audit', () => ({ logAudit: vi.fn() }))
vi.mock('next/cache', () => ({
  revalidatePath: revalidatePathMock,
  revalidateTag: revalidateTagMock,
}))

import { DELETE } from './route'

const BUSINESS_ID = '11111111-1111-4111-8111-111111111111'

type MediaRow = { id: string; storage_path: string }

function setup({
  category = 'logo',
  mediaRows,
  mediaCount,
  business = {
    id: BUSINESS_ID,
    logo_url: 'https://cdn.example.com/legacy-logo.webp',
    cover_image_url: 'https://cdn.example.com/current-cover.webp',
  },
  deleteError = null,
}: {
  category?: string
  mediaRows?: MediaRow[]
  mediaCount?: number
  business?: { id: string; logo_url: string; cover_image_url: string }
  deleteError?: { message: string } | null
} = {}) {
  const resolvedMediaRows: MediaRow[] =
    mediaRows ??
    Array.from({ length: 23 }, (_, index) => ({
      id: `media-${index + 1}`,
      storage_path: `https://cdn.example.com/media-${index + 1}.webp`,
    }))
  const resolvedMediaCount = mediaCount ?? resolvedMediaRows.length
  const mediaFilters: Array<[string, unknown]> = []
  const mediaOrders: string[] = []
  const businessUpdate = vi.fn()
  const mediaDeleteIds = vi.fn()

  const businessLookup = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockResolvedValue({ data: business, error: null }),
  }
  const mediaLookup = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockImplementation((column: string, value: unknown) => {
      mediaFilters.push([column, value])
      return mediaLookup
    }),
    order: vi.fn().mockImplementation((column: string) => {
      mediaOrders.push(column)
      return mediaLookup
    }),
    limit: vi.fn().mockResolvedValue({ data: resolvedMediaRows, count: resolvedMediaCount, error: null }),
  }
  const businessUpdateQuery = {
    update: vi.fn().mockImplementation(() => {
      businessUpdate()
      return businessUpdateQuery
    }),
    eq: vi.fn().mockReturnThis(),
    select: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({ data: { id: BUSINESS_ID }, error: null }),
    maybeSingle: vi.fn().mockResolvedValue({ data: { id: BUSINESS_ID }, error: null }),
  }
  const mediaDeleteQuery = {
    delete: vi.fn().mockReturnThis(),
    in: vi.fn().mockImplementation((_column: string, ids: string[]) => {
      mediaDeleteIds(ids)
      return Promise.resolve({ error: deleteError })
    }),
  }

  const tableCalls: string[] = []
  const admin = {
    from: vi.fn().mockImplementation((table: string) => {
      tableCalls.push(table)
      if (table === 'businesses') {
        return tableCalls.filter((name) => name === 'businesses').length === 1
          ? businessLookup
          : businessUpdateQuery
      }
      return tableCalls.filter((name) => name === 'business_media').length === 1
        ? mediaLookup
        : mediaDeleteQuery
    }),
  }

  requireAdminMock.mockResolvedValue({ ok: true, userId: '22222222-2222-4222-8222-222222222222' })
  checkRateLimitMock.mockResolvedValue({ ok: true })
  createServiceClientMock.mockReturnValue(admin)

  return {
    admin,
    category,
    mediaFilters,
    mediaOrders,
    businessUpdate,
    mediaDeleteIds,
    mediaLookup,
  }
}

function makeRequest(category: string) {
  return {
    url: `https://eah.test/api/admin/upload-business-image?businessId=${BUSINESS_ID}&category=${category}`,
  } as Parameters<typeof DELETE>[0]
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('DELETE /api/admin/upload-business-image', () => {
  it('deletes every fetched logo row when the exact row count fits the safe batch', async () => {
    const state = setup()
    const response = await DELETE(makeRequest('logo'))
    const payload = await response.json()

    expect(response.status).toBe(200)
    expect(payload).toMatchObject({ ok: true })
    expect(state.mediaLookup.select).toHaveBeenCalledWith('id, storage_path', { count: 'exact' })
    expect(state.mediaLookup.limit).toHaveBeenCalledWith(1000)
    expect(state.mediaOrders).toEqual(['sort_order', 'created_at', 'id'])
    expect(state.mediaFilters).toContainEqual(['business_id', BUSINESS_ID])
    expect(state.mediaFilters).toContainEqual(['media_type', 'logo'])
    expect(state.mediaDeleteIds).toHaveBeenCalledWith(
      Array.from({ length: 23 }, (_, index) => `media-${index + 1}`),
    )
  })

  it('refuses a truncated result before changing cover pointers or deleting rows', async () => {
    const rows = Array.from({ length: 1000 }, (_, index) => ({
      id: `media-${index + 1}`,
      storage_path: `https://cdn.example.com/media-${index + 1}.webp`,
    }))
    const state = setup({ category: 'cover', mediaRows: rows, mediaCount: 1001 })
    const response = await DELETE(makeRequest('cover'))
    const payload = await response.json()

    expect(response.status).toBe(409)
    expect(payload.error).toContain('لم يتم حذف أي صورة')
    expect(state.businessUpdate).not.toHaveBeenCalled()
    expect(state.mediaDeleteIds).not.toHaveBeenCalled()
  })

  it('clears a cover mirror only after confirming the full media result set', async () => {
    const state = setup({ category: 'cover' })
    const response = await DELETE(makeRequest('cover'))

    expect(response.status).toBe(200)
    expect(state.businessUpdate).toHaveBeenCalledTimes(1)
    expect(state.mediaDeleteIds).toHaveBeenCalledTimes(1)
  })
})
