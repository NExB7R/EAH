'use server'

import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { phoneSearchResultSchema, type PhoneSearchResult } from '@/lib/types/phone-search'

export async function searchCustomerByPhoneAction(phone: string): Promise<PhoneSearchResult> {
  const sessionClient = await createClient()
  const {
    data: { user },
  } = await sessionClient.auth.getUser()

  if (!user || user.is_anonymous) {
    return { ok: false, error: 'يجب تسجيل الدخول بحساب مسجل' }
  }

  const digitsOnly = typeof phone === 'string' ? phone.replace(/\D/g, '') : ''
  if (!/^0\d{10,13}$/.test(digitsOnly)) {
    return { ok: false, error: 'رقم الهاتف غير صالح' }
  }

  try {
    // The searcher ID comes only from the verified server session.
    // The matching RPC will be executable by service_role only.
    const serviceClient = createServiceClient()
    const { data, error } = await serviceClient.rpc('search_customer_by_phone', {
      p_phone: digitsOnly,
      p_searcher_id: user.id,
    })

    if (error) return { ok: false, error: 'تعذر تنفيذ البحث' }

    // Zod strips unexpected properties if an RPC response adds private fields.
    const parsed = phoneSearchResultSchema.safeParse(data)
    if (!parsed.success) return { ok: false, error: 'استجابة غير صالحة' }
    return parsed.data
  } catch {
    return { ok: false, error: 'تعذر تنفيذ البحث حاليًا' }
  }
}
