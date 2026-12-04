import { NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/service'
import { createNotification } from '@/lib/notifications/server'
import { logError, captureException } from '@/lib/logging/errors'
import { verifyCron } from '@/lib/auth/cron'

// ═══════════════════════════════════════════════════════════
// EAH — Cron: Trial Notifications (يومي)
//   • أيام 7 / 15 / 25 / 28 / 30 من التجربة
//   • notified_days[] يمنع التكرار
//   • يوم 15 = رسالة "بوست FB + سكرين" (بطلب المالك)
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
    title: '🎁 فاضلك 15 يوم — عايز تكمّل؟',
    body: 'اعمل بوست على صفحتك + تقييم على صفحتنا، وابعت السكرين على واتساب لتمديد التجربة.',
    deepLink: '/merchant/subscription',
  },
  {
    day: 21,
    title: '💡 عارف مين بيزورك؟',
    body: 'اتفرج على تقرير زوار نشاطك — إيه الأوقات النشطة، ومين عملاؤك المتكررين.',
    deepLink: '/merchant/insights',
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
  {
    day: 30,
    title: '🔔 آخر يوم في تجربتك',
    body: 'آخر يوم — بعدها هترجع للباقة الأساسية. اشترك دلوقتي وحافظ على كل المزايا.',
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
async function downgradeExpiredTrialsLegacy(
  supabase: ReturnType<typeof createServiceClient>,
  now: Date,
): Promise<{ count: number; ids: string[] }> {
  const { data: expired, error: readError } = await supabase
    .from('business_subscriptions')
    .select('id, business_id, business:businesses(name, owner_profile_id)')
    .eq('status', 'trial')
    .eq('is_trial', true)
    .lt('expires_at', now.toISOString())

  if (readError) throw readError
  if (!expired || expired.length === 0) return { count: 0, ids: [] }

  const { data: basicPlan, error: planError } = await supabase
    .from('subscription_plans')
    .select('id, duration_days')
    .eq('code', 'basic')
    .eq('is_active', true)
    .maybeSingle()

  if (planError) throw planError
  if (!basicPlan) throw new Error('Active basic subscription plan is unavailable')

  const ids = expired.map((row) => row.id as string)
  const { error: updateError } = await supabase
    .from('business_subscriptions')
    .update({ status: 'expired', updated_at: now.toISOString() })
    .in('id', ids)
    .eq('status', 'trial')

  if (updateError) throw updateError

  for (const sub of expired) {
    const business = sub.business as unknown as
      | { name: string; owner_profile_id: string | null }
      | null

    const { error: insertError } = await supabase.from('business_subscriptions').insert({
      business_id: sub.business_id,
      plan_id: basicPlan.id,
      status: 'active',
      is_trial: false,
      starts_at: now.toISOString(),
      expires_at: new Date(
        now.getTime() + (basicPlan.duration_days ?? 3650) * 24 * 60 * 60 * 1000,
      ).toISOString(),
    })

    if (insertError) {
      console.error('[trial-notifications] legacy basic fallback insert failed:', {
        subscriptionId: sub.id,
        error: insertError.message,
      })
      continue
    }

    if (!business?.owner_profile_id) continue
    try {
      await createNotification({
        userId: business.owner_profile_id,
        type: 'admin',
        title: 'انتهت تجربتك المجانية',
        body: `تجربة "${business.name}" انتهت — رجعت للباقة الأساسية. اشترك دلوقتي واسترجع كل المزايا.`,
        deepLink: '/merchant/subscription',
      })
    } catch (notificationError) {
      console.error(
        '[trial-notifications] legacy notification failed:',
        notificationError instanceof Error ? notificationError.message : 'unknown error',
      )
    }
  }

  return { count: ids.length, ids }
}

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
  mode: 'atomic' | 'legacy_trials_only'
}

async function expireDueSubscriptions(
  supabase: ReturnType<typeof createServiceClient>,
  now: Date,
): Promise<ExpiryRun> {
  const { data, error } = await supabase.rpc('expire_business_subscriptions', {
    p_now: now.toISOString(),
    p_limit: 500,
  })

  if (error) {
    const migrationMissing =
      error.code === 'PGRST202' ||
      error.code === '42883' ||
      /expire_business_subscriptions.*(not found|does not exist)|schema cache/i.test(error.message)

    if (!migrationMissing) throw error

    console.error(
      '[subscription-expiry] atomic RPC is not installed; using the trial-only compatibility path',
    )
    const legacy = await downgradeExpiredTrialsLegacy(supabase, now)
    return { ...legacy, mode: 'legacy_trials_only' }
  }

  const result = data as
    | { ok: boolean; count?: number; subscriptions?: ExpiredSubscription[] }
    | null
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

    // 1) Downgrade التجارب المنتهية أولاً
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
