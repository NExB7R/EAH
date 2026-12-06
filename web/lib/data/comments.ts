// ═══════════════════════════════════════════════════════════
// EAH — Comments Data Layer
// ═══════════════════════════════════════════════════════════

import 'server-only'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { isQaFixtureBusinessSlug, shouldIncludeQaFixturesInLocalDemo } from './published-business-pool'
import { buildPublicCommentTree, type CommentNode, type PublicCommentRow } from './comments-core'
import { requireSuccessfulQuery } from './query-result'

export type { CommentNode } from './comments-core'

/**
 * Public comments are read server-side because the live database intentionally
 * does not grant anonymous SELECT on business_comments. The query is bounded
 * to approved comments for a published, non-QA business, and author identities
 * are projected through the account privacy settings before serialization.
 */
export async function getComments(businessId: string): Promise<CommentNode[]> {
  let service: ReturnType<typeof createServiceClient>
  try {
    service = createServiceClient()
  } catch (error) {
    console.error('[comments] public comment client unavailable:', error)
    return []
  }

  const { data: business, error: businessError } = await service
    .from('businesses')
    .select('slug')
    .eq('id', businessId)
    .eq('is_published', true)
    .maybeSingle()

  if (businessError) {
    console.error('[comments] public business check failed:', businessError.message)
    return []
  }
  if (
    !business ||
    (isQaFixtureBusinessSlug(business.slug) && !shouldIncludeQaFixturesInLocalDemo())
  ) {
    return []
  }

  const { data: rawComments, error: commentsError } = await service
    .from('business_comments')
    .select(
      'id, business_id, user_id, parent_id, content, depth, likes_count, is_edited, image_urls, created_at',
    )
    .eq('business_id', businessId)
    .eq('status', 'approved')
    .order('created_at', { ascending: true })

  if (commentsError) {
    console.error('[comments] approved public comments unavailable:', commentsError.message)
    return []
  }

  const rows = (rawComments ?? []) as unknown as PublicCommentRow[]
  if (rows.length === 0) return []

  const reviewerIds = [...new Set(rows.map((row) => row.user_id).filter(Boolean))]
  const { data: profiles, error: profilesError } = reviewerIds.length
    ? await service
        .from('profiles')
        .select('id, display_name, alias, display_name_mode, avatar_url, hide_avatar')
        .in('id', reviewerIds)
    : { data: [], error: null }

  if (profilesError) {
    console.error('[comments] public author projection unavailable:', profilesError.message)
  }

  const profileMap = new Map(
    (profiles ?? []).map((profile) => [
      profile.id,
      {
        display_name: profile.display_name,
        alias: profile.alias,
        display_name_mode: profile.display_name_mode,
        avatar_url: profile.avatar_url,
        hide_avatar: profile.hide_avatar,
      },
    ]),
  )

  // Personal like state is an optional enhancement; it must never break public reading.
  const likedIds = new Set<string>()
  try {
    const authClient = await createClient()
    const {
      data: { user },
      error: authError,
    } = await authClient.auth.getUser()

    if (!authError && user && !user.is_anonymous) {
      const { data: likes, error: likesError } = await authClient
        .from('comment_likes')
        .select('comment_id')
        .eq('user_id', user.id)
        .in(
          'comment_id',
          rows.map((row) => row.id),
        )

      if (likesError) {
        console.error('[comments] personal comment likes unavailable:', likesError.message)
      } else {
        for (const like of likes ?? []) likedIds.add(like.comment_id)
      }
    }
  } catch (error) {
    console.error('[comments] could not resolve personal like state:', error)
  }

  return buildPublicCommentTree(rows, profileMap, likedIds)
}

// ─── إيجاد التعليق الجذر (root) ───
export async function getRootCommentId(commentId: string): Promise<string | null> {
  const supabase = await createClient()
  let currentId: string | null = commentId

  // Comment depth is constrained to 0–2, so at most three reads are valid.
  for (let hops = 0; currentId && hops <= 2; hops++) {
    const result = await supabase
      .from('business_comments')
      .select('id, parent_id')
      .eq('id', currentId)
      .eq('status', 'approved')
      .maybeSingle()

    if (result.error || !result.data) return null

    const row: { id: string; parent_id: string | null } = result.data
    if (!row.parent_id) return row.id
    currentId = row.parent_id
  }

  // Never treat a truncated parent chain as a root.
  return null
}

// ─── هل المستخدم متابع الـ thread؟ ───
export async function isFollowingThread(userId: string, rootCommentId: string): Promise<boolean> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('comment_thread_follows')
    .select('id')
    .eq('user_id', userId)
    .eq('root_comment_id', rootCommentId)
    .maybeSingle()
  return !!data
}

// ─── كل متابعين الـ thread ───
export async function getThreadFollowers(rootCommentId: string): Promise<string[]> {
  const authClient = await createClient()
  const {
    data: { user },
  } = await authClient.auth.getUser()

  if (!user || user.is_anonymous) return []

  let service: ReturnType<typeof createServiceClient>
  try {
    service = createServiceClient()
  } catch (error) {
    console.error('[comments] service client unavailable for thread notifications:', error)
    return []
  }

  const { data: comment, error: commentError } = await service
    .from('business_comments')
    .select('business_id, businesses!inner(slug, is_published)')
    .eq('id', rootCommentId)
    .eq('status', 'approved')
    .maybeSingle()

  if (commentError || !comment) return []

  const business = comment.businesses as unknown as
    | { slug: string; is_published: boolean }
    | null
  if (
    !business?.is_published ||
    (isQaFixtureBusinessSlug(business.slug) && !shouldIncludeQaFixturesInLocalDemo())
  ) {
    return []
  }

  const { data, error } = await service
    .from('comment_thread_follows')
    .select('user_id')
    .eq('root_comment_id', rootCommentId)

  if (error) {
    console.error('[comments] thread follower lookup failed:', error.message)
    return []
  }

  return (data ?? []).map((row) => (row as { user_id: string }).user_id)
}

// ─── كل الـ root comments اللي المستخدم متابعها (لنشاط معين) ───
export async function getMyFollowingRootIds(businessId: string, userId: string): Promise<string[]> {
  const supabase = await createClient()
  const result = await supabase
    .from('comment_thread_follows')
    .select('root_comment_id')
    .eq('user_id', userId)
    .eq('business_id', businessId)
  const data =
    requireSuccessfulQuery(
      result,
      'تعذر تحميل متابعاتك للتعليقات. حاول إعادة تحميل الصفحة.',
    ) ?? []
  return data.map((r) => (r as { root_comment_id: string }).root_comment_id)
}
