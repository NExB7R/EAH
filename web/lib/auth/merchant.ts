import 'server-only'

import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { canManageMerchantBusiness } from './merchant-access-core'

/**
 * Resolve the current merchant's single linked activity.
 * The session, stored role and exact owner relation are checked independently.
 */
export async function requireMerchantBusiness() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError) {
      console.error('[requireMerchantBusiness] authentication lookup failed:', authError.message)
      return { ok: false as const, error: 'تعذر التحقق من تسجيل الدخول' }
    }
    if (!user || user.is_anonymous) {
      return { ok: false as const, error: 'لازم تسجل دخول بحساب صاحب النشاط' }
    }

    const [roleResult, businessResult] = await Promise.all([
      supabase.from('user_roles').select('role').eq('user_id', user.id).maybeSingle(),
      // trial_used مقفول على جلسة المستخدم؛ القراءة محصورة بصاحب النشاط المتحقق منه
      createServiceClient()
        .from('businesses')
        .select('id, slug, name, owner_profile_id, trial_used, is_published')
        .eq('owner_profile_id', user.id)
        .limit(1)
        .maybeSingle(),
    ])

    if (roleResult.error) {
      console.error('[requireMerchantBusiness] role lookup failed:', roleResult.error.message)
      return { ok: false as const, error: 'تعذر التحقق من دور الحساب' }
    }
    if (businessResult.error) {
      console.error(
        '[requireMerchantBusiness] ownership lookup failed:',
        businessResult.error.message,
      )
      return { ok: false as const, error: 'تعذر التحقق من النشاط المرتبط بحسابك' }
    }
    if (roleResult.data?.role !== 'merchant') {
      return { ok: false as const, error: 'الصلاحية دي متاحة لصاحب النشاط فقط' }
    }
    if (!businessResult.data) {
      return { ok: false as const, error: 'مفيش نشاط مرتبط بحسابك' }
    }
    if (
      !canManageMerchantBusiness(
        roleResult.data.role,
        user.id,
        businessResult.data.owner_profile_id,
      )
    ) {
      return { ok: false as const, error: 'مش مسموحلك تدير النشاط ده' }
    }

    return { ok: true as const, supabase, userId: user.id, biz: businessResult.data }
  } catch (error) {
    console.error(
      '[requireMerchantBusiness] authorization lookup rejected:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return { ok: false as const, error: 'تعذر التحقق من صلاحيات صاحب النشاط' }
  }
}
