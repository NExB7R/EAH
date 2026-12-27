import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  getAdminFeaturedBusinesses,
  getAudienceCounts,
  getTopBusinesses,
  getUserIdsForAudience,
} from './admin'

const { createClientMock, createAdminServiceClientMock } = vi.hoisted(() => ({
  createClientMock: vi.fn(),
  createAdminServiceClientMock: vi.fn(),
}))

vi.mock('server-only', () => ({}))
vi.mock('next/cache', () => ({
  unstable_cache: (callback: (...args: never[]) => unknown) => callback,
}))
vi.mock('@/lib/supabase/server', () => ({
  createClient: createClientMock,
}))
vi.mock('@/lib/auth/admin-service', () => ({
  createAdminServiceClient: createAdminServiceClientMock,
}))

type QueryResult = {
  data?: Record<string, unknown>[]
  count?: number | null
  error: { message: string } | null
}

type QueryRecord = {
  table: string
  selectArgs: unknown[]
  filters: { method: string; args: unknown[] }[]
}

function queryBuilder(table: string, result: QueryResult, records: QueryRecord[]) {
  const record: QueryRecord = { table, selectArgs: [], filters: [] }
  records.push(record)
  const builder: Record<string, unknown> = {}
  builder.select = vi.fn((...args: unknown[]) => {
    record.selectArgs = args
    return builder
  })
  for (const method of ['eq', 'not', 'is', 'in', 'gt', 'gte', 'lt', 'order', 'limit', 'or']) {
    builder[method] = vi.fn((...args: unknown[]) => {
      record.filters.push({ method, args })
      return builder
    })
  }
  builder.then = (resolve: (value: unknown) => unknown, reject?: (reason: unknown) => unknown) =>
    Promise.resolve(result).then(resolve, reject)
  return builder
}

function setup(results: { table: string; result: QueryResult }[]) {
  const records: QueryRecord[] = []
  const from = vi.fn((table: string) => {
    const next = results.shift()
    if (!next || next.table !== table) {
      throw new Error(`Unexpected table query: ${table}`)
    }
    return queryBuilder(table, next.result, records)
  })
  createAdminServiceClientMock.mockResolvedValue({ from })
  return { from, records }
}

describe('admin audience data access', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('counts customer and seller roles via the verified service client using the real user_id column', async () => {
    const { from, records } = setup([
      { table: 'profiles', result: { count: 100, error: null } },
      { table: 'user_roles', result: { count: 60, error: null } },
      { table: 'user_roles', result: { count: 40, error: null } },
      { table: 'profiles', result: { count: 35, error: null } },
      { table: 'profiles', result: { count: 12, error: null } },
    ])

    await expect(getAudienceCounts()).resolves.toEqual([
      { type: 'all', label: 'كل المستخدمين', count: 100 },
      { type: 'customers', label: 'المستخدمون العاديون', count: 60 },
      { type: 'merchants', label: 'أصحاب الأنشطة', count: 40 },
      { type: 'verified', label: 'الموثقين', count: 35 },
      { type: 'premium', label: 'المميزين', count: 12 },
    ])

    expect(createAdminServiceClientMock).toHaveBeenCalledOnce()
    expect(createClientMock).not.toHaveBeenCalled()
    expect(from).toHaveBeenCalledTimes(5)
    const roleReads = records.filter((record) => record.table === 'user_roles')
    expect(roleReads).toHaveLength(2)
    expect(roleReads.map((record) => record.selectArgs[0])).toEqual(['user_id', 'user_id'])
    expect(roleReads[0]?.filters).toContainEqual({ method: 'eq', args: ['role', 'customer'] })
    expect(roleReads[1]?.filters).toContainEqual({ method: 'eq', args: ['role', 'merchant'] })
  })

  it('resolves broadcast recipient IDs from all matching roles through the verified service client', async () => {
    const { from, records } = setup([
      {
        table: 'user_roles',
        result: {
          data: [{ user_id: 'buyer-1' }, { user_id: 'buyer-2' }],
          error: null,
        },
      },
    ])

    await expect(getUserIdsForAudience('customers')).resolves.toEqual(['buyer-1', 'buyer-2'])

    expect(createAdminServiceClientMock).toHaveBeenCalledOnce()
    expect(createClientMock).not.toHaveBeenCalled()
    expect(from).toHaveBeenCalledWith('user_roles')
    expect(records[0]?.selectArgs[0]).toBe('user_id')
    expect(records[0]?.filters).toContainEqual({ method: 'eq', args: ['role', 'customer'] })
  })
  it('loads every recipient page instead of silently stopping at the API row limit', async () => {
    const firstPage = Array.from({ length: 500 }, (_, index) => ({
      user_id: `buyer-${String(index).padStart(3, '0')}`,
    }))
    const secondPage = [{ user_id: 'buyer-500' }]
    const { from, records } = setup([
      { table: 'user_roles', result: { data: firstPage, error: null } },
      { table: 'user_roles', result: { data: secondPage, error: null } },
    ])

    const recipients = await getUserIdsForAudience('customers')

    expect(recipients).toHaveLength(501)
    expect(recipients[0]).toBe('buyer-000')
    expect(recipients[500]).toBe('buyer-500')
    expect(from).toHaveBeenCalledTimes(2)
    expect(records[0]?.filters).toContainEqual({
      method: 'order',
      args: ['user_id', { ascending: true }],
    })
    expect(records[1]?.filters).toContainEqual({
      method: 'gt',
      args: ['user_id', 'buyer-499'],
    })
    expect(records[1]?.filters).toContainEqual({
      method: 'limit',
      args: [500],
    })
  })

  it('paginates profile-based audiences with the stable profile ID cursor', async () => {
    const { from, records } = setup([
      {
        table: 'profiles',
        result: {
          data: Array.from({ length: 500 }, (_, index) => ({
            id: `profile-${String(index).padStart(3, '0')}`,
          })),
          error: null,
        },
      },
      { table: 'profiles', result: { data: [{ id: 'profile-500' }], error: null } },
    ])

    const recipients = await getUserIdsForAudience('all')

    expect(recipients).toHaveLength(501)
    expect(recipients[500]).toBe('profile-500')
    expect(from).toHaveBeenCalledTimes(2)
    expect(records[1]?.filters).toContainEqual({
      method: 'gt',
      args: ['id', 'profile-499'],
    })
  })

  it('loads restricted admin featured-business data only after the admin guard', async () => {
    const featuredRow = {
      id: 'business-1',
      name: 'مطعم الاختبار',
      slug: 'restaurant-1',
      business_type: 'restaurant',
      area: 'شبين القناطر',
      cover_image_url: null,
      is_published: true,
      is_featured: true,
      featured_pin: false,
      featured_order: 1,
      featured_until: null,
      created_at: '2026-12-01T00:00:00.000Z',
    }
    const { from, records } = setup([
      { table: 'businesses', result: { data: [featuredRow], error: null } },
    ])

    await expect(getAdminFeaturedBusinesses()).resolves.toEqual([featuredRow])

    expect(createAdminServiceClientMock).toHaveBeenCalledOnce()
    expect(createClientMock).not.toHaveBeenCalled()
    expect(from).toHaveBeenCalledWith('businesses')
    expect(records[0]?.filters).toContainEqual({
      method: 'or',
      args: ['is_featured.eq.true,is_published.eq.true'],
    })
  })

  it('loads top-visited business details using the verified admin client and excludes QA/demo slugs', async () => {
    const { from, records } = setup([
      {
        table: 'page_view_events',
        result: {
          data: [
            { business_id: 'business-1' },
            { business_id: 'business-1' },
            { business_id: 'business-qa' },
          ],
          error: null,
        },
      },
      {
        table: 'businesses',
        result: {
          data: [{ id: 'business-1', name: 'مطعم حي', slug: 'local-restaurant' }],
          error: null,
        },
      },
    ])

    await expect(getTopBusinesses(7, 10)).resolves.toEqual([
      { id: 'business-1', name: 'مطعم حي', slug: 'local-restaurant', count: 2 },
    ])

    expect(createAdminServiceClientMock).toHaveBeenCalledOnce()
    expect(createClientMock).not.toHaveBeenCalled()
    expect(from).toHaveBeenNthCalledWith(1, 'page_view_events')
    expect(from).toHaveBeenNthCalledWith(2, 'businesses')
    const businessRead = records.find((record) => record.table === 'businesses')
    expect(businessRead?.filters).toContainEqual({
      method: 'not',
      args: ['slug', 'ilike', 'demo-%'],
    })
    expect(businessRead?.filters).toContainEqual({
      method: 'not',
      args: ['slug', 'ilike', 'qa-test-%'],
    })
    expect(businessRead?.filters).toContainEqual({
      method: 'not',
      args: ['slug', 'ilike', 'eah-qa-test-%'],
    })
  })
})
