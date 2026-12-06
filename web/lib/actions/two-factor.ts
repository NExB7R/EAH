'use server'

import { authenticator } from 'otplib'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { revalidatePath } from 'next/cache'
import { strictLimiter, checkRateLimit } from '@/lib/rate-limit'
import { decryptTwoFactorSecret } from '@/lib/auth/two-factor-crypto'

type SetupResult = { ok: true; qr: string; secret: string } | { ok: false; error: string }
type VerifyResult = { ok: true; backup_codes: string[] } | { ok: false; error: string }
type SimpleResult = { ok: true } | { ok: false; error: string }

async function getAuthenticatedUser() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()

    if (error) {
      console.error('[two-factor] session lookup failed:', error.message)
      return null
    }

    if (!user || user.is_anonymous) return null
    return { supabase, user }
  } catch (error) {
    console.error(
      '[two-factor] session lookup rejected:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return null
  }
}

async function checkTwoFactorLimit(
  action: 'disable',
  userId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const result = await checkRateLimit(strictLimiter, `two-factor:${action}:${userId}`, {
    failClosed: true,
  })
  return result.ok ? { ok: true } : { ok: false, error: result.error }
}

const MFA_UNAVAILABLE_ERROR =
  'المصادقة الثنائية غير متاحة حاليًا حتى يكتمل فرض رمز التحقق عند تسجيل الدخول.'

// Keep these Server Actions closed even if a caller bypasses the hidden UI.
export async function setupTwoFactor(): Promise<SetupResult> {
  return { ok: false, error: MFA_UNAVAILABLE_ERROR }
}

export async function verifyTwoFactor(_code: string): Promise<VerifyResult> {
  return { ok: false, error: MFA_UNAVAILABLE_ERROR }
}

// 3. Disable — requires a valid current TOTP code.
export async function disableTwoFactor(code: string): Promise<SimpleResult> {
  if (!/^\d{6}$/.test(code)) return { ok: false, error: 'الكود لازم 6 أرقام' }

  const session = await getAuthenticatedUser()
  if (!session) return { ok: false, error: 'غير مصرح' }

  const limit = await checkTwoFactorLimit('disable', session.user.id)
  if (!limit.ok) return limit

  let service: ReturnType<typeof createServiceClient>
  try {
    service = createServiceClient()
  } catch (error) {
    console.error(
      '[two-factor] private client unavailable:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return { ok: false, error: 'خدمة الأمان غير متاحة مؤقتًا' }
  }

  const { data: row, error: rowError } = await service
    .from('user_2fa')
    .select('secret, enabled_at')
    .eq('user_id', session.user.id)
    .maybeSingle()

  if (rowError) {
    console.error('[two-factor] active secret lookup failed:', rowError.message)
    return { ok: false, error: 'تعذر التحقق من المصادقة الثنائية' }
  }
  if (!row?.secret || !row.enabled_at) return { ok: false, error: 'غير مفعّل' }

  let plainSecret: string
  try {
    plainSecret = decryptTwoFactorSecret(row.secret)
  } catch (error) {
    console.error(
      '[two-factor] active secret could not be decrypted:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return { ok: false, error: 'تعذر قراءة إعداد المصادقة الثنائية. راجع الدعم.' }
  }

  if (!authenticator.check(code, plainSecret)) {
    return { ok: false, error: 'كود غير صحيح' }
  }

  const { data: deleted, error } = await service
    .from('user_2fa')
    .delete()
    .eq('user_id', session.user.id)
    .select('user_id')
    .maybeSingle()

  if (error || !deleted) {
    console.error('[two-factor] disable write failed:', error?.message ?? 'no row deleted')
    return { ok: false, error: 'فشل الإلغاء' }
  }

  revalidatePath('/admin/profile')
  revalidatePath('/account/security')
  return { ok: true }
}
