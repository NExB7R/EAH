import { toPublicReviewer, type PublicReviewerProfile } from '@/lib/profile/public-reviewer'

export type CommentNode = {
  id: string
  business_id: string
  user_id: string
  parent_id: string | null
  content: string
  depth: number
  likes_count: number
  is_edited: boolean
  image_urls: string[]
  created_at: string
  author: {
    display_name: string
    avatar_url: string | null
  }
  liked_by_me: boolean
  replies: CommentNode[]
}

export type PublicCommentRow = Omit<CommentNode, 'author' | 'liked_by_me' | 'replies'>

export function buildPublicCommentTree(
  rows: PublicCommentRow[],
  profiles: ReadonlyMap<string, PublicReviewerProfile>,
  likedIds: ReadonlySet<string>,
): CommentNode[] {
  const nodes = new Map<string, CommentNode>()
  const roots: CommentNode[] = []

  for (const row of rows) {
    nodes.set(row.id, {
      ...row,
      image_urls: Array.isArray(row.image_urls) ? row.image_urls : [],
      author: toPublicReviewer(profiles.get(row.user_id)),
      liked_by_me: likedIds.has(row.id),
      replies: [],
    })
  }

  for (const node of nodes.values()) {
    const parent = node.parent_id ? nodes.get(node.parent_id) : undefined
    if (parent) parent.replies.push(node)
    else roots.push(node)
  }

  return roots
}
