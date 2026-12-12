import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getCategoryComparison, hasPublishedMenu } from './insights'

const { createClientMock, createServiceClientMock } = vi.hoisted(() => ({
  createClientMock: vi.fn(),
  createServiceClientMock: vi.fn(),
}))

vi.mock('server-only', () => ({}))
vi.mock('@/lib/supabase/server', () => ({ createClient: createClientMock }))
vi.mock('@/lib/supabase/service', () => ({ createServiceClient: createServiceClientMock }))

type SetupOptions = {
  business?: { business_type: string } | null
  businessError?: { message: string } | null
  peers?: Array<{ id: string; rating_avg: number; rating_count: number }> | null
  peerError?: { message: string } | null
  rejectService?: boolean
}

function setup({
  business = { business_type: 'restaurant' },
  businessError = null,
  peers = [
    { id: 'peer-1', rating_avg: 4.4, rating_count: 20 },
    { id: 'peer-2', rating_avg: 3.6, rating_count: 10 },
    { id: 'peer-3', rating_avg: 0, rating_count: 0 },
  ],
  peerError = null,
  rejectService = false,
}: SetupOptions = {}) {
  const businessMaybeSingle = vi.fn().mockResolvedValue({ data: business, error: businessError })
  const businessEq = vi.fn().mockReturnThis()
  const businessSelect = vi.fn().mockReturnThis()
  const sessionQuery = {
    select: businessSelect,
    eq: businessEq,
    maybeSingle: businessMaybeSingle,
  }
  const sessionFrom = vi.fn().mockReturnValue(sessionQuery)
  createClientMock.mockResolvedValue({ from: sessionFrom })

  const peerEq = vi.fn().mockReturnThis()
  const peerNot = vi.fn().mockReturnThis()
  const peerSelect = vi.fn().mockReturnThis()
  const peerNeq = vi.fn().mockResolvedValue({ data: peers, error: peerError })
  const peerQuery = {
    select: peerSelect,
    eq: peerEq,
    not: peerNot,
    neq: peerNeq,
  }
  const serviceFrom = vi.fn().mockReturnValue(peerQuery)
  if (rejectService) {
    createServiceClientMock.mockImplementation(() => {
      throw new Error('service client unavailable')
    })
  } else {
    createServiceClientMock.mockReturnValue({ from: serviceFrom })
  }

  return {
    businessEq,
    businessSelect,
    businessMaybeSingle,
    sessionFrom,
    peerEq,
    peerNot,
    peerSelect,
    peerNeq,
    serviceFrom,
  }
}

describe('getCategoryComparison', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('authorizes the target with the session client, then reads only public peer fields server-side', async () => {
    const mocks = setup()

    await expect(getCategoryComparison('business-1')).resolves.toEqual({
      avgRating: 4,
      avgPageViews: 0,
      avgOrders: 0,
      totalInCategory: 3,
    })

    expect(mocks.sessionFrom).toHaveBeenCalledWith('businesses')
    expect(mocks.businessSelect).toHaveBeenCalledWith('business_type')
    expect(mocks.businessEq).toHaveBeenCalledWith('id', 'business-1')
    expect(mocks.businessMaybeSingle).toHaveBeenCalledOnce()

    expect(createServiceClientMock).toHaveBeenCalledOnce()
    expect(mocks.serviceFrom).toHaveBeenCalledWith('businesses')
    expect(mocks.peerSelect).toHaveBeenCalledWith('id, rating_avg, rating_count')
    expect(mocks.peerEq).toHaveBeenNthCalledWith(1, 'business_type', 'restaurant')
    expect(mocks.peerEq).toHaveBeenNthCalledWith(2, 'is_published', true)
    expect(mocks.peerNot).toHaveBeenNthCalledWith(1, 'slug', 'ilike', 'demo-%')
    expect(mocks.peerNot).toHaveBeenNthCalledWith(2, 'slug', 'ilike', 'qa-test-%')
    expect(mocks.peerNot).toHaveBeenNthCalledWith(3, 'slug', 'ilike', 'eah-qa-test-%')
    expect(mocks.peerNeq).toHaveBeenCalledWith('id', 'business-1')
  })

  it('returns an empty comparison when there are no eligible peers', async () => {
    const mocks = setup({ peers: [] })

    await expect(getCategoryComparison('business-1')).resolves.toEqual({
      avgRating: 0,
      avgPageViews: 0,
      avgOrders: 0,
      totalInCategory: 0,
    })

    expect(mocks.peerNeq).toHaveBeenCalledWith('id', 'business-1')
  })

  it('does not create a service client when RLS denies access to the requested business', async () => {
    const mocks = setup({ business: null })

    await expect(getCategoryComparison('private-business')).resolves.toBeNull()

    expect(mocks.businessMaybeSingle).toHaveBeenCalledOnce()
    expect(createServiceClientMock).not.toHaveBeenCalled()
  })

  it('fails closed when the session access check errors', async () => {
    setup({ businessError: { message: 'permission denied' } })

    await expect(getCategoryComparison('business-1')).resolves.toBeNull()
    expect(createServiceClientMock).not.toHaveBeenCalled()
  })

  it('returns an empty comparison when the peer lookup fails', async () => {
    setup({ peerError: { message: 'read unavailable' } })

    await expect(getCategoryComparison('business-1')).resolves.toEqual({
      avgRating: 0,
      avgPageViews: 0,
      avgOrders: 0,
      totalInCategory: 0,
    })
  })

  it('returns an empty comparison when the privileged client cannot be created', async () => {
    setup({ rejectService: true })

    await expect(getCategoryComparison('business-1')).resolves.toEqual({
      avgRating: 0,
      avgPageViews: 0,
      avgOrders: 0,
      totalInCategory: 0,
    })
  })
})

describe('business menu metrics', () => {
  it('requires a published menu record, not merely any business image', () => {
    expect(hasPublishedMenu(1)).toBe(true)
    expect(hasPublishedMenu(0)).toBe(false)
    expect(hasPublishedMenu(null)).toBe(false)
    expect(hasPublishedMenu(Number.NaN)).toBe(false)
  })
})
