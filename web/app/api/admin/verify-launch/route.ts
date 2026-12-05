import { NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/service'
import { requireAdmin } from '@/lib/auth/admin'

export const dynamic = 'force-dynamic'
export const maxDuration = 30

type CheckResult = {
  category: string
  check_name: string
  status: 'ok' | 'warn' | 'fail'
  message: string
}

const responseHeaders = { 'Cache-Control': 'private, no-store, max-age=0' }
const allowedRoles = new Set(['super_admin', 'merchant', 'customer'])

export async function GET(request: Request) {
  const access = await requireAdmin()
  if (!access.ok) {
    return NextResponse.json({ error: 'غير مصرح' }, { status: 403, headers: responseHeaders })
  }

  if (request.headers.get('sec-fetch-site') === 'cross-site') {
    return NextResponse.json({ error: 'طلب غير مسموح' }, { status: 403, headers: responseHeaders })
  }

  const svc = createServiceClient()
  const checks: CheckResult[] = []
  const add = (category: string, check_name: string, status: CheckResult['status'], message: string) => {
    checks.push({ category, check_name, status, message })
  }

  // 1. Database connectivity
  try {
    const { error } = await svc.from('profiles').select('id', { count: 'exact', head: true }).limit(1)
    add('البنية التحتية', 'اتصال قاعدة البيانات', error ? 'fail' : 'ok', error ? 'تعذر الاتصال' : 'الاتصال يعمل')
  } catch {
    add('البنية التحتية', 'اتصال قاعدة البيانات', 'fail', 'تعذر الاتصال')
  }

  // 2. The platform must retain exactly one super-admin.
  try {
    const { count, error } = await svc
      .from('user_roles')
      .select('user_id', { count: 'exact', head: true })
      .eq('role', 'super_admin')
    add(
      'الصلاحيات',
      'حساب الأدمن الأعلى',
      error || count !== 1 ? 'fail' : 'ok',
      error ? 'تعذر التحقق من حساب الأدمن' : count === 1 ? 'يوجد حساب أدمن أعلى واحد' : `العدد الحالي: ${count ?? 0}`,
    )
  } catch {
    add('الصلاحيات', 'حساب الأدمن الأعلى', 'fail', 'تعذر التحقق من حساب الأدمن')
  }

  // 3. Detect legacy demo/QA records without deleting or exposing their content.
  try {
    const results = await Promise.all([
      svc.from('businesses').select('id', { count: 'exact', head: true }).like('slug', 'demo-%'),
      svc.from('businesses').select('id', { count: 'exact', head: true }).like('slug', 'qa-test-%'),
      svc.from('businesses').select('id', { count: 'exact', head: true }).like('slug', 'eah-qa-test-%'),
    ])
    if (results.some((result) => result.error)) {
      add('البيانات', 'مراجعة بيانات التجربة', 'warn', 'تعذر إكمال جرد بيانات التجربة')
    } else {
      const count = results.reduce((total, result) => total + (result.count ?? 0), 0)
      add(
        'البيانات',
        'مراجعة بيانات التجربة',
        count === 0 ? 'ok' : 'warn',
        count === 0 ? 'لم تُرصد أنشطة تجريبية بالبادئات المعروفة' : `يوجد ${count} سجل تجريبي يحتاج مراجعة يدوية؛ لم يتم حذف أي بيانات`,
      )
    }
  } catch {
    add('البيانات', 'مراجعة بيانات التجربة', 'warn', 'تعذر إكمال جرد بيانات التجربة')
  }

  // 4. Check every published, non-fixture business for a primary branch.
  try {
    const { data: businesses, error } = await svc
      .from('businesses')
      .select('id')
      .eq('is_published', true)
      .not('slug', 'ilike', 'demo-%')
      .not('slug', 'ilike', 'qa-test-%')
      .not('slug', 'ilike', 'eah-qa-test-%')
      .limit(501)

    if (error) {
      add('الأنشطة', 'الفروع الأساسية للأنشطة المنشورة', 'fail', 'تعذر فحص الأنشطة المنشورة')
    } else if (!businesses?.length) {
      add('الأنشطة', 'الفروع الأساسية للأنشطة المنشورة', 'warn', 'لا توجد أنشطة فعلية منشورة للفحص')
    } else if (businesses.length > 500) {
      add('الأنشطة', 'الفروع الأساسية للأنشطة المنشورة', 'warn', 'تجاوز العدد حد الفحص الآمن؛ يلزم فحص مقسّم إلى صفحات')
    } else {
      const ids = businesses.map((business) => business.id)
      const { data: branches, error: branchError } = await svc
        .from('business_branches')
        .select('business_id')
        .in('business_id', ids)
        .eq('is_primary', true)
      if (branchError) {
        add('الأنشطة', 'الفروع الأساسية للأنشطة المنشورة', 'fail', 'تعذر فحص الفروع')
      } else {
        const withPrimary = new Set((branches ?? []).map((branch) => branch.business_id))
        const missing = ids.filter((id) => !withPrimary.has(id)).length
        add(
          'الأنشطة',
          'الفروع الأساسية للأنشطة المنشورة',
          missing === 0 ? 'ok' : 'fail',
          missing === 0 ? `تم فحص ${ids.length} نشاطًا؛ لكل نشاط فرع أساسي` : `${missing} نشاط بلا فرع أساسي`,
        )
      }
    }
  } catch {
    add('الأنشطة', 'الفروع الأساسية للأنشطة المنشورة', 'fail', 'تعذر فحص الفروع')
  }

  // 5. One account must not own multiple businesses.
  try {
    const { data, error } = await svc
      .from('businesses')
      .select('owner_profile_id')
      .not('owner_profile_id', 'is', null)
      .limit(1001)
    if (error) {
      add('الملكية', 'عدم تكرار مالك النشاط', 'fail', 'تعذر فحص الملكيات')
    } else if ((data ?? []).length > 1000) {
      add('الملكية', 'عدم تكرار مالك النشاط', 'warn', 'تجاوز عدد الملكيات حد الفحص؛ يلزم فحص مقسّم إلى صفحات')
    } else {
      const counts = new Map<string, number>()
      for (const row of data ?? []) {
        const ownerId = row.owner_profile_id
        if (ownerId) counts.set(ownerId, (counts.get(ownerId) ?? 0) + 1)
      }
      const duplicates = [...counts.values()].filter((count) => count > 1).length
      add(
        'الملكية',
        'عدم تكرار مالك النشاط',
        duplicates === 0 ? 'ok' : 'fail',
        duplicates === 0 ? 'لا توجد ملكيات مكررة' : `${duplicates} حساب مرتبط بأكثر من نشاط`,
      )
    }
  } catch {
    add('الملكية', 'عدم تكرار مالك النشاط', 'fail', 'تعذر فحص الملكيات')
  }

  // 6. Only the three documented role keys may exist.
  try {
    const { data, error } = await svc.from('user_roles').select('role').limit(1001)
    if (error) {
      add('الصلاحيات', 'سلامة مفاتيح الأدوار', 'fail', 'تعذر فحص الأدوار')
    } else if ((data ?? []).length > 1000) {
      add('الصلاحيات', 'سلامة مفاتيح الأدوار', 'warn', 'تجاوزت الحسابات حد الفحص؛ يلزم فحص مقسّم إلى صفحات')
    } else {
      const unknown = [...new Set((data ?? []).map((row) => row.role).filter((role) => !allowedRoles.has(role)))]
      add(
        'الصلاحيات',
        'سلامة مفاتيح الأدوار',
        unknown.length === 0 ? 'ok' : 'fail',
        unknown.length === 0 ? 'كل الحسابات تستخدم الأدوار المعتمدة' : 'توجد مفاتيح أدوار غير معتمدة تحتاج مراجعة',
      )
    }
  } catch {
    add('الصلاحيات', 'سلامة مفاتيح الأدوار', 'fail', 'تعذر فحص الأدوار')
  }

  // 7. Verify the standing RPC through its returned error, not only thrown exceptions.
  try {
    const { error } = await svc.rpc('can_interact' as never, {
      p_user_id: '00000000-0000-0000-0000-000000000000',
    } as never)
    add('الأنظمة', 'نظام الالتزام', error ? 'fail' : 'ok', error ? 'فشل فحص وظيفة الالتزام' : 'وظيفة الالتزام متاحة')
  } catch {
    add('الأنظمة', 'نظام الالتزام', 'fail', 'فشل فحص وظيفة الالتزام')
  }

  // 8. Verify autopilot trigger state.
  try {
    const { data, error } = await svc.rpc('check_trigger_status' as never, {
      p_table: 'public.trust_events',
      p_trigger: 'trigger_autopilot_penalties',
    } as never)
    const trigger = data as { exists?: boolean; enabled?: boolean } | null
    if (error) {
      add('الأنظمة', 'التشغيل التلقائي', 'warn', 'تعذر التحقق من حالة المشغّل')
    } else {
      add(
        'الأنظمة',
        'التشغيل التلقائي',
        trigger?.exists && trigger.enabled ? 'ok' : 'fail',
        trigger?.exists && trigger.enabled ? 'المشغّل موجود ومفعّل' : 'المشغّل غير موجود أو غير مفعّل',
      )
    }
  } catch {
    add('الأنظمة', 'التشغيل التلقائي', 'warn', 'تعذر التحقق من حالة المشغّل')
  }

  // 9. Public phone and WhatsApp values must remain private.
  try {
    const { count, error } = await svc
      .from('business_contact_methods')
      .select('id', { count: 'exact', head: true })
      .eq('is_public', true)
      .in('method_type', ['phone', 'whatsapp'])
    add(
      'الخصوصية',
      'حماية أرقام التواصل',
      error ? 'fail' : count === 0 ? 'ok' : 'fail',
      error ? 'تعذر فحص قنوات التواصل' : count === 0 ? 'لا توجد أرقام هاتف أو واتساب عامة' : `تم رصد ${count ?? 0} قناة هاتف عامة`,
    )
  } catch {
    add('الخصوصية', 'حماية أرقام التواصل', 'fail', 'تعذر فحص قنوات التواصل')
  }

  // 10. The service role bypasses RLS: API reads cannot prove RLS correctness.
  add('الأمان', 'التحقق من سياسات RLS', 'warn', 'غير متحقق من داخل التطبيق. يلزم pgTAP على قاعدة QA مستقلة بصلاحيات anon وauthenticated.')

  // 11. Trigger source cannot be inspected through this PostgREST check.
  add('الأنظمة', 'Trigger إشعار التقييم', 'warn', 'تعريف المشغّل غير متاح للفحص هنا؛ لا نعتبره سليمًا قبل تحقق SQL مستقل.')

  // 12. Notifications storage connectivity.
  try {
    const { error } = await svc.from('notifications').select('id', { count: 'exact', head: true }).limit(1)
    add('التواصل', 'تخزين الإشعارات', error ? 'fail' : 'ok', error ? 'جدول الإشعارات غير متاح' : 'تخزين الإشعارات متاح')
  } catch {
    add('التواصل', 'تخزين الإشعارات', 'fail', 'تعذر فحص تخزين الإشعارات')
  }

  // 13. Critical events require review; the check never mutates or resolves them.
  try {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    const { count, error } = await svc
      .from('system_errors')
      .select('id', { count: 'exact', head: true })
      .is('resolved_at', null)
      .in('severity', ['high', 'critical'])
      .gte('created_at', since)
    add(
      'المراقبة',
      'الأخطاء المهمة خلال 24 ساعة',
      error ? 'warn' : count === 0 ? 'ok' : 'warn',
      error ? 'تعذر فحص سجل الأخطاء' : count === 0 ? 'لا توجد أخطاء مهمة غير محلولة' : `يوجد ${count ?? 0} خطأ يحتاج مراجعة`,
    )
  } catch {
    add('المراقبة', 'الأخطاء المهمة خلال 24 ساعة', 'warn', 'تعذر فحص سجل الأخطاء')
  }

  const okCount = checks.filter((check) => check.status === 'ok').length
  const warnCount = checks.filter((check) => check.status === 'warn').length
  const failCount = checks.filter((check) => check.status === 'fail').length

  return NextResponse.json(
    { timestamp: new Date().toISOString(), total: checks.length, okCount, warnCount, failCount, checks },
    { headers: responseHeaders },
  )
}
