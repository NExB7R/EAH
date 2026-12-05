import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { apiLimiter, checkRateLimit } from '@/lib/rate-limit'
import { isQaFixtureBusinessSlug } from '@/lib/data/published-business-pool'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// ═══════════════════════════════════════════════════════════
// EAH — Offline Queue Flush
// Idempotent: select+insert/delete (لا toggle — retry-safe)
// review/comment: form-data → 409 discard (لا يمكن حفظها)
// ═══════════════════════════════════════════════════════════

const PayloadSchema = z.object({
  ownerUserId: z.string().uuid().optional(),
  type: z.enum(['favorite', 'follow', 'like', 'review', 'comment']),
  payload: z.record(z.string(), z.unknown()),
})

async function canCreateInteraction(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
): Promise<boolean | null> {
  const { data, error } = await supabase.rpc('can_interact', { p_user_id: userId })
  if (error || !data || typeof data !== 'object' || Array.isArray(data)) return null

  const result = data as { can?: unknown }
  return typeof result.can === 'boolean' ? result.can : null
}

function restrictedResponse() {
  return NextResponse.json(
    {
      ok: false,
      error: 'account_restricted',
      discard: true,
      code: 'ACCOUNT_RESTRICTED',
    },
    { status: 409 },
  )
}

export async function POST(req: NextRequest) {
  // 1. Auth
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user || user.is_anonymous) {
    return NextResponse.json({ ok: false, error: 'unauthenticated' }, { status: 401 })
  }

  let privileged: ReturnType<typeof createServiceClient>
  try {
    privileged = createServiceClient()
  } catch {
    return NextResponse.json({ ok: false, error: 'service_unavailable' }, { status: 503 })
  }

  // 2. Rate limit (30 flushes/min — كافٍ)
  const rl = await checkRateLimit(apiLimiter, `offline-flush:${user.id}`, { failClosed: true })
  if (!rl.ok) {
    return NextResponse.json({ ok: false, error: rl.error }, { status: 429 })
  }

  // 3. Parse + validate
  const body = await req.json().catch(() => null)
  const parsed = PayloadSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'invalid_payload' }, { status: 400 })
  }

  const { ownerUserId, type, payload } = parsed.data

  if (!ownerUserId || ownerUserId !== user.id) {
    return NextResponse.json(
      {
        ok: false,
        error: 'queue_owner_mismatch',
        discard: true,
        code: ownerUserId ? 'QUEUE_OWNER_MISMATCH' : 'QUEUE_OWNER_UNKNOWN',
      },
      { status: 409 },
    )
  }

  // 4. review/comment — form-data, غير قابل للـ queue
  if (type === 'review' || type === 'comment') {
    return NextResponse.json(
      { ok: false, error: 'online_only', discard: true, code: 'FORM_DATA_NOT_QUEUEABLE' },
      { status: 409 },
    )
  }

  // 5. favorite/follow → business_activities
  if (type === 'favorite' || type === 'follow') {
    const { businessId, action } = payload as { businessId?: unknown; action?: unknown }
    if (
      typeof businessId !== 'string' ||
      !z.string().uuid().safeParse(businessId).success ||
      (action !== 'add' && action !== 'remove')
    ) {
      return NextResponse.json({ ok: false, error: 'invalid_payload' }, { status: 400 })
    }

    const { data: business, error: businessError } = await privileged
      .from('businesses')
      .select('id, slug')
      .eq('id', businessId)
      .eq('is_published', true)
      .maybeSingle()

    if (businessError) {
      return NextResponse.json({ ok: false, error: 'business_unavailable' }, { status: 503 })
    }
    if (!business || isQaFixtureBusinessSlug(business.slug)) {
      return NextResponse.json(
        { ok: false, error: 'activity_unavailable', discard: true, code: 'ACTIVITY_NOT_PUBLIC' },
        { status: 409 },
      )
    }

    if (action === 'add') {
      const canInteract = await canCreateInteraction(supabase, user.id)
      if (canInteract === null) {
        return NextResponse.json({ ok: false, error: 'standing_unavailable' }, { status: 503 })
      }
      if (!canInteract) return restrictedResponse()

      const { data: existing } = await supabase
        .from('business_activities')
        .select('id')
        .eq('business_id', businessId)
        .eq('user_id', user.id)
        .eq('activity_type', type)
        .maybeSingle()

      if (!existing) {
        const { error } = await supabase.from('business_activities').insert({
          business_id: businessId,
          user_id: user.id,
          activity_type: type,
        })
        if (error && error.code !== '23505') {
          return NextResponse.json({ ok: false, error: 'db_error' }, { status: 500 })
        }
      }
    } else {
      const { error } = await supabase
        .from('business_activities')
        .delete()
        .eq('business_id', businessId)
        .eq('user_id', user.id)
        .eq('activity_type', type)
      if (error) {
        return NextResponse.json({ ok: false, error: 'db_error' }, { status: 500 })
      }
    }

    return NextResponse.json({ ok: true })
  }

  // 6. like → comment_likes
  if (type === 'like') {
    const { commentId, action } = payload as { commentId?: unknown; action?: unknown }
    if (
      typeof commentId !== 'string' ||
      !z.string().uuid().safeParse(commentId).success ||
      (action !== 'add' && action !== 'remove')
    ) {
      return NextResponse.json({ ok: false, error: 'invalid_payload' }, { status: 400 })
    }

    const { data: comment, error: commentError } = await supabase
      .from('business_comments')
      .select('business_id')
      .eq('id', commentId)
      .eq('status', 'approved')
      .maybeSingle()

    if (commentError) {
      return NextResponse.json({ ok: false, error: 'comment_unavailable' }, { status: 503 })
    }
    if (!comment) {
      return NextResponse.json(
        { ok: false, error: 'comment_unavailable', discard: true, code: 'COMMENT_NOT_PUBLIC' },
        { status: 409 },
      )
    }

    const { data: business, error: businessError } = await privileged
      .from('businesses')
      .select('slug')
      .eq('id', comment.business_id)
      .eq('is_published', true)
      .maybeSingle()

    if (businessError) {
      return NextResponse.json({ ok: false, error: 'business_unavailable' }, { status: 503 })
    }
    if (!business || isQaFixtureBusinessSlug(business.slug)) {
      return NextResponse.json(
        { ok: false, error: 'comment_unavailable', discard: true },
        { status: 409 },
      )
    }

    if (action === 'add') {
      const canInteract = await canCreateInteraction(supabase, user.id)
      if (canInteract === null) {
        return NextResponse.json({ ok: false, error: 'standing_unavailable' }, { status: 503 })
      }
      if (!canInteract) return restrictedResponse()

      const { data: existing } = await supabase
        .from('comment_likes')
        .select('id')
        .eq('comment_id', commentId)
        .eq('user_id', user.id)
        .maybeSingle()

      if (!existing) {
        const { error } = await supabase
          .from('comment_likes')
          .insert({ comment_id: commentId, user_id: user.id })
        if (error && error.code !== '23505') {
          return NextResponse.json({ ok: false, error: 'db_error' }, { status: 500 })
        }
      }
    } else {
      const { error } = await supabase
        .from('comment_likes')
        .delete()
        .eq('comment_id', commentId)
        .eq('user_id', user.id)
      if (error) {
        return NextResponse.json({ ok: false, error: 'db_error' }, { status: 500 })
      }
    }

    return NextResponse.json({ ok: true })
  }

  return NextResponse.json({ ok: false, error: 'unknown_type' }, { status: 400 })
}
