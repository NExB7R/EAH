import { describe, expect, it } from 'vitest'
import { buildPublicCommentTree, type PublicCommentRow } from './comments-core'

const rows: PublicCommentRow[] = [
  {
    id: 'root',
    business_id: 'business-1',
    user_id: 'user-1',
    parent_id: null,
    content: 'تعليق أساسي',
    depth: 0,
    likes_count: 2,
    is_edited: false,
    image_urls: [],
    created_at: '2026-12-06T10:00:00.000Z',
  },
  {
    id: 'reply',
    business_id: 'business-1',
    user_id: 'user-2',
    parent_id: 'root',
    content: 'رد',
    depth: 1,
    likes_count: 0,
    is_edited: false,
    image_urls: [],
    created_at: '2026-12-06T10:01:00.000Z',
  },
]

describe('buildPublicCommentTree', () => {
  it('builds replies and projects only privacy-safe author fields', () => {
    const profiles = new Map([
      [
        'user-1',
        {
          display_name: 'الاسم الحقيقي',
          alias: 'اللقب',
          display_name_mode: 'alias',
          avatar_url: 'https://example.test/avatar.webp',
          hide_avatar: true,
        },
      ],
    ])

    const root = buildPublicCommentTree(rows, profiles, new Set(['root']))[0]
    if (!root) throw new Error('Expected a root comment')

    expect(root).toMatchObject({
      id: 'root',
      author: { display_name: 'اللقب', avatar_url: null },
      liked_by_me: true,
      replies: [
        {
          id: 'reply',
          author: { display_name: 'مستخدم EAH', avatar_url: null },
          liked_by_me: false,
        },
      ],
    })
    expect(root.author).not.toHaveProperty('alias')
    expect(root.author).not.toHaveProperty('user_id')
  })

  it('keeps a reply with no returned parent as a root instead of dropping it', () => {
    const orphan = buildPublicCommentTree(
      [{ ...rows[1]!, parent_id: 'missing-parent' }],
      new Map(),
      new Set(),
    )[0]
    if (!orphan) throw new Error('Expected an orphan comment to remain visible')

    expect(orphan.id).toBe('reply')
    expect(orphan.replies).toEqual([])
  })
})
