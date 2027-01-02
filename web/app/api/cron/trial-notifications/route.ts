import { NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/service'
import { createNotification } from '@/lib/notifications/server'
import { logError, captureException } from '@/lib/logging/errors'
import { verifyCron } from '@/lib/auth/cron'
import { isAtomicSubscriptionRuntimeReady } from '@/lib/data/subscription-runtime'

// ═══════════════════════════════════════════════════════════
// EAH — Cron: Trial Notifications (يومي)
//   • الأيام 3 / 7 / 15 / 21 / 25 / 28 من التجربة
//   • notified_days[] يمنع التكرار
//   • لا تُشترط منشورات أو تقييمات مقابل تمديد التجربة
// ═══════════════════════════════════════════════════════════

type Milestone = {
  day: number
  title: string
  body: string
  deepLink: string
}

const MILESTONES: Milestone[] = [
  {
    day: 3,
    title: '🚀 أول 3 أيام — عايز صدفة؟',
    body: 'انشر أول عرض من لوحة التحكم، أو أضف صور جديدة لنشاطك عشان يجذب أكثر.',
    deepLink: '/merchant/offers',
  },
  {
    day: 7,
    title: '🎯 تجربتك شغّالة تمام',
    body: 'شوف إحصائياتك في لوحة التحكم — عارف عملاءك جايين منين؟',
    deepLink: '/merchant',
  },
  {
    day: 15,
    title: '🎁 منتصف التجربة — راجع أداء نشاطك',
    body: 'راجع إحصائيات نشاطك الأساسية، وحدّث صورك ومعلوماتك وشارك رابط صفحتك مع عملائك. التقييمات اختيارية وتعكس التجربة الحقيقية فقط.',
    deepLink: '/merchant',
  },
  {
    day: 21,
    title: '💡 خلّي صفحة نشاطك أقوى',
    body: 'راجع زيارات نشاطك الأساسية، وحدّث الصور أو تفاصيل النشاط ووسائل التواصل لتسهيل وصول المستخدمين إليك.',
    deepLink: '/merchant/business',
  },
  {
    day: 25,
    title: '⏰ فاضلك 5 أيام بس',
    body: 'باقي 5 أيام في تجربتك المجانية. اختار باقتك واستمر بدون انقطاع.',
    deepLink: '/merchant/subscription',
  },
  {
    day: 28,
    title: '⏳ يومين وتنتهي التجربة',
    body: 'اشترك دلوقتي — عرض مميز بيستنى. لو محتاج نساعدك، كلمنا على واتساب.',
    deepLink: '/merchant/subscription',
  },
]

type TrialSub = {
  id: string
  business_id: string
  expires_at: string
  starts_at: string | null
  notified_days: number[] | null
  business: { name: string; owner_profile_id: string | null } | null
}

function daysElapsed(startsAt: string | null, now: Date, fallback: number): number {
  if (!startsAt) return fallback
  const start = new Date(startsAt).getTime()
  return Math.floor((now.getTime() - start) / (24 * 60 * 60 * 1000))
}

// ─── Legacy trial-only fallback — used only until the atomic DB migration is applied.
type ExpiredSubscription = {
  subscription_id: string
  business_id: string
  business_name: string
  owner_profile_id: string | null
  old_plan_code: string | null
  was_trial: boolean
  expires_at: string
  basic_subscription_id: string
}

type ExpiryRun = {
  count: number
  ids: string[]
  mode: 'atomic' | 'blocked_until_atomic_runtime'
}

async function expireDueSubscriptions(
  supabase: ReturnType<typeof createServiceClient>,
  now: Date,
): Promise<ExpiryRun> {
  // Do not run legacy multi-step updates when the atomic database runtime is absent.
  // The trial stays untouched until the reviewed atomic expiry migration is installed.
  if (!(await isAtomicSubscriptionRuntimeReady())) {
    console.error(
      '[subscription-expiry] atomic runtime is not ready; subscription rows were left unchanged',
    )
    return { count: 0, ids: [], mode: 'blocked_until_atomic_runtime' }
  }

  const { data, error } = await supabase.rpc('expire_business_subscriptions', {
    p_now: now.toISOString(),
    p_limit: 500,
  })

  // Once the atomic marker is installed, a missing or broken RPC is an operational
  // error. Never fall back to independent UPDATE + INSERT statements.
  if (error) throw error

  const result = data as {
    ok: boolean
    count?: number
    subscriptions?: ExpiredSubscription[]
  } | null
  if (!result?.ok) throw new Error('Subscription expiry RPC returned an invalid response')

  const expired = result.subscriptions ?? []
  for (const item of expired) {
    if (!item.owner_profile_id) continue

    try {
      await createNotification({
        userId: item.owner_profile_id,
        type: 'admin',
        title: item.was_trial ? 'انتهت تجربتك المجانية' : 'انتهى اشتراك نشاطك',
        body: item.was_trial
          ? `تجربة "${item.business_name}" انتهت — رجع النشاط للباقة الأساسية. تقدر تطلب باقة جديدة في أي وقت.`
          : `انتهى اشتراك "${item.business_name}" — رجع النشاط للباقة الأساسية، وتقدر تطلب تجديد الباقة من لوحة الاشتراك.`,
        deepLink: '/merchant/subscription',
      })
    } catch (notificationError) {
      console.error(
        '[subscription-expiry] notification failed:',
        notificationError instanceof Error ? notificationError.message : 'unknown error',
      )
    }
  }

  return {
    count: result.count ?? expired.length,
    ids: expired.map((item) => item.subscription_id),
    mode: 'atomic',
  }
}
export async function GET(req: Request) {
  const denied = verifyCron(req)
  if (denied) return denied

  try {
    const supabase = createServiceClient()
    const now = new Date()

    // 1) Downgrade حسابات أصحاب الأنشطة المنتهية أولًا
    const expiry = await expireDueSubscriptions(supabase, now)

    // 2) إشعارات الـ milestones للتجارب النشطة
    const { data: subs, error } = await supabase
      .from('business_subscriptions')
      .select(
        `
        id, business_id, starts_at, expires_at, notified_days,
        business:businesses(name, owner_profile_id)
      `,
      )
      .eq('status', 'trial')
      .eq('is_trial', true)
      .gt('expires_at', now.toISOString())

    if (error) {
      await logError({
        severity: 'medium',
        source: 'cron',
        message: `trial-notifications fetch failed: ${error.message}`,
        path: '/api/cron/trial-notifications',
      })
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
    }

    const rows = (subs ?? []) as unknown as TrialSub[]

    let sent = 0
    const summary: { sub: string; day: number }[] = []

    for (const sub of rows) {
      const ownerId = sub.business?.owner_profile_id
      const bizName = sub.business?.name ?? 'نشاطك'
      if (!ownerId) continue

      // حساب الأيام المنقضية — من starts_at أو من expires_at كـ fallback
      const elapsed = sub.starts_at
        ? daysElapsed(sub.starts_at, now, 0)
        : Math.max(
            0,
            30 -
              Math.ceil(
                (new Date(sub.expires_at).getTime() - now.getTime()) / (24 * 60 * 60 * 1000),
              ),
          )

      const already = sub.notified_days ?? []

      // اعرض أعلى milestone لسه مبعوتش (لو فات أيام كتير)
      const milestone = MILESTONES.slice()
        .reverse()
        .find((m) => elapsed >= m.day && !already.includes(m.day))

      if (!milestone) continue

      await createNotification({
        userId: ownerId,
        type: 'admin',
        title: milestone.title,
        body: milestone.body.replace('تجربتك', `تجربة "${bizName}"`),
        deepLink: milestone.deepLink,
      })

      const nextNotified = [...already, milestone.day]

      await supabase
        .from('business_subscriptions')
        .update({ notified_days: nextNotified })
        .eq('id', sub.id)

      sent++
      summary.push({ sub: sub.id, day: milestone.day })
    }

    return NextResponse.json({
      ok: true,
      expiredAndDowngraded: expiry.count,
      expiryMode: expiry.mode,
      checked: rows.length,
      sent,
      summary,
    })
  } catch (err) {
    await captureException(err, {
      severity: 'high',
      source: 'cron',
      path: '/api/cron/trial-notifications',
    })
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}
