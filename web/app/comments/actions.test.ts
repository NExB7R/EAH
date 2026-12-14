import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  createServiceClient: vi.fn(),
  checkRateLimit: vi.fn(),
  checkCanInteract: vi.fn(),
  getThreadFollowers: vi.fn(),
  createNotification: vi.fn(),
  revalidatePath: vi.fn(),
}))

vi.mock('@/lib/supabase/server', () => ({ createClient: mocks.createClient }))
vi.mock('@/lib/supabase/service', () => ({ createServiceClient: mocks.createServiceClient }))
vi.mock('@/lib/rate-limit', () => ({
  strictLimiter: {},
  checkRateLimit: mocks.checkRateLimit,
}))
vi.mock('@/lib/auth/standing', () => ({
  checkCanInteract: mocks.checkCanInteract,
  getStandingErrorMessage: vi.fn(() => 'غير مسموح'),
}))
vi.mock('@/lib/data/comments', () => ({
  getRootCommentId: vi.fn(),
  getThreadFollowers: mocks.getThreadFollowers,
}))
vi.mock('@/lib/notifications/server', () => ({ createNotification: mocks.createNotification }))
vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }))

import { createComment } from './actions'

const USER_ID = '11111111-1111-4111-8111-111111111111'
const OTHER_USER_ID = '22222222-2222-4222-8222-222222222222'
const BUSINESS_ID = '33333333-3333-4333-8333-333333333333'
const COMMENT_ID = '44444444-4444-4444-8444-444444444444'
const BUSINESS_SLUG = 'public-local-business'
const CLOUD = 'eah-cloud'
const OWN_COMMENT_IMAGE = `https://res.cloudinary.com/${CLOUD}/image/upload/v1730000000/eah/comments/${USER_ID}/comment.jpg`

function createHarness() {
  let insertedComment: Record<string, unknown> | null = null
  const commentInsert = vi.fn((payload: Record<string, unknown>) => {
    insertedComment = payload
    return { select: () => ({ single: async () => ({ data: { id: COMMENT_ID }, error: null }) }) }
  })
  const activityInsert = vi.fn().mockResolvedValue({ error: null })
  const followUpsert = vi.fn().mockResolvedValue({ error: null })
  const supabase = {
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: { id: USER_ID, is_anonymous: false } },
      }),
    },
    from: vi.fn((table: string) => {
      if (table === 'business_comments') return { insert: commentInsert }
      if (table === 'comment_thread_follows') return { upsert: followUpsert }
      if (table === 'business_activities') return { insert: activityInsert }
      throw new Error(`Unexpected table ${table}`)
    }),
  }
  const serviceClient = {
    from: vi.fn((table: string) => {
      if (table !== 'businesses') throw new Error(`Unexpected service table ${table}`)
      return {
        select: (columns: string) => {
          const query = { eq: vi.fn(), maybeSingle: vi.fn() }
          query.eq.mockReturnValue(query)
          if (columns === 'id, slug') {
            query.maybeSingle.mockResolvedValue({
              data: { id: BUSINESS_ID, slug: BUSINESS_SLUG },
              error: null,
            })
          } else if (columns === 'name') {
            query.maybeSingle.mockResolvedValue({ data: { name: 'نشاط محلي' }, error: null })
          } else {
            query.maybeSingle.mockResolvedValue({
              data: { owner_profile_id: null, name: 'نشاط محلي' },
              error: null,
            })
          }
          return query
        },
      }
    }),
  }

  mocks.createClient.mockResolvedValue(supabase)
  mocks.createServiceClient.mockReturnValue(serviceClient)
  mocks.checkRateLimit.mockResolvedValue({ ok: true })
  mocks.checkCanInteract.mockResolvedValue({ can: true })
  mocks.getThreadFollowers.mockResolvedValue([])
  mocks.createNotification.mockResolvedValue(undefined)

  return { supabase, commentInsert, activityInsert, followUpsert, getInsertedComment: () => insertedComment }
}

function createFormData(imageUrl: string) {
  const formData = new FormData()
  formData.set('content', 'تعليق مفيد')
  formData.set('image_urls', JSON.stringify([imageUrl]))
  return formData
}

describe('createComment image ownership', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    process.env.CLOUDINARY_CLOUD_NAME = CLOUD
  })

  it('persists an image uploaded under the current user comment namespace', async () => {
    const harness = createHarness()
    await expect(createComment(BUSINESS_ID, BUSINESS_SLUG, createFormData(OWN_COMMENT_IMAGE))).resolves.toEqual({
      ok: true,
    })
    expect(harness.commentInsert).toHaveBeenCalledOnce()
    expect(harness.getInsertedComment()?.image_urls).toEqual([OWN_COMMENT_IMAGE])
    expect(harness.activityInsert).toHaveBeenCalledOnce()
  })

  it.each([
    {
      label: 'another user comment image',
      url: `https://res.cloudinary.com/${CLOUD}/image/upload/v1730000000/eah/comments/${OTHER_USER_ID}/comment.jpg`,
    },
    {
      label: 'business media',
      url: `https://res.cloudinary.com/${CLOUD}/image/upload/v1730000000/eah/businesses/business-1/logo.jpg`,
    },
    {
      label: 'profile avatar',
      url: `https://res.cloudinary.com/${CLOUD}/image/upload/v1730000000/eah/avatars/${USER_ID}/avatar.jpg`,
    },
    {
      label: 'private authenticated order media',
      url: `https://res.cloudinary.com/${CLOUD}/image/authenticated/s--abcdefgh--/v1730000000/eah/orders/order-1/attachment.jpg`,
    },
    { label: 'external HTTPS image', url: 'https://example.com/image.jpg' },
    {
      label: 'a foreign Cloudinary account',
      url: `https://res.cloudinary.com/other-cloud/image/upload/v1730000000/eah/comments/${USER_ID}/comment.jpg`,
    },
  ])('rejects $label before inserting a comment', async ({ url }) => {
    const harness = createHarness()
    await expect(createComment(BUSINESS_ID, BUSINESS_SLUG, createFormData(url))).resolves.toEqual({
      ok: false,
      error: 'صور التعليق لازم تكون من الصور اللي رفعتها من حسابك.',
    })
    expect(harness.commentInsert).not.toHaveBeenCalled()
    expect(harness.activityInsert).not.toHaveBeenCalled()
  })
})
