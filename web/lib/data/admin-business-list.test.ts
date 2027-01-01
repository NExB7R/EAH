import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getAdminBusinessesPage } from './admin-business-list'

const { requireAdminMock, createServiceClientMock } = vi.hoisted(() => ({
  requireAdminMock: vi.fn(),
  createServiceClientMock: vi.fn(),
}))

vi.mock('server-only', () => ({}))
vi.mock('@/lib/auth/admin', () => ({
  requireAdmin: requireAdminMock,
}))
vi.mock('@/lib/supabase/service', () => ({
  createServiceClient: createServiceClientMock,
}))

function queryBuilder(result: Record<string, unknown>) {
  const builder: Record<string, unknown> = {}
  for (const method of ['select', 'order', 'limit', 'eq', 'is', 'not', 'or', 'range']) {
    builder[method] = vi.fn(() => builder)
  }
  builder.then = (resolve: (value: unknown) => unknown, reject?: (reason: unknown) => unknown) =>
    Promise.resolve(result).then(resolve, reject)
  return builder
}

function setup() {
  const sessionClient = { from: vi.fn() }
  requireAdminMock.mockResolvedValue({
    ok: true,
    userId: 'admin-user',
    role: 'super_admin',
    supabase: sessionClient,
  })

  let queryNumber = 0
  const from = vi.fn(() => {
    const result =
      queryNumber++ < 5
        ? { count: 0, error: null }
        : { data: [], count: 0, error: null }
    return queryBuilder(result)
  })
  createServiceClientMock.mockReturnValue({ from })

  return { sessionClient, from }
}

describe('getAdminBusinessesPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('reads business counts and rows through the service client only after admin authorization', async () => {
    const { sessionClient, from } = setup()

    await expect(
      getAdminBusinessesPage({ status: 'all', page: 1 }),
    ).resolves.toMatchObject({
      businesses: [],
      counts: { all: 0, pending: 0, published: 0, rejected: 0, adminOwned: 0 },
      total: 0,
      page: 1,
      pageSize: 25,
      ownerSearchLimited: false,
    })

    expect(requireAdminMock).toHaveBeenCalledOnce()
    expect(createServiceClientMock).toHaveBeenCalledOnce()
    expect(from).toHaveBeenCalledTimes(6)
    expect(sessionClient.from).not.toHaveBeenCalled()
  })

  it('does not create or use a service client when the caller is not an admin', async () => {
    requireAdminMock.mockResolvedValue({ ok: false, error: 'غير مصرح' })

    await expect(getAdminBusinessesPage({ status: 'all' })).rejects.toThrow('غير مصرح')

    expect(createServiceClientMock).not.toHaveBeenCalled()
  })
})
