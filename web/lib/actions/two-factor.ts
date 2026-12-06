'use server'

import { authenticator } from 'otplib'
import QRCode from 'qrcode'
import crypto from 'crypto'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { revalidatePath } from 'next/cache'
import { strictLimiter, checkRateLimit } from '@/lib/rate-limit'
import { decryptTwoFactorSecret, encryptTwoFactorSecret } from '@/lib/auth/two-factor-crypto'

type SetupResult = { ok: true; qr: string; secret: string } | { ok: false; error: string }
type VerifyResult = { ok: true; backup_codes: string[] } | { ok: false; error: string }
type SimpleResult = { ok: true } | { ok: false; error: string }

const ISSUER = 'EAH'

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
  action: 'setup' | 'verify' | 'disable',
  userId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const result = await checkRateLimit(strictLimiter, `two-factor:${action}:${userId}`, {
    failClosed: true,
  })
  return result.ok ? { ok: true } : { ok: false, error: result.error }
}

// 1. Setup — generate secret + QR for the authenticated user.
export async function setupTwoFactor(): Promise<SetupResult> {
  const session = await getAuthenticatedUser()
  if (!session) return { ok: false, error: 'غير مصرح' }

  const limit = await checkTwoFactorLimit('setup', session.user.id)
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

  const { data: existing, error: existingError } = await service
    .from('user_2fa')
    .select('enabled_at')
    .eq('user_id', session.user.id)
    .maybeSingle()

  if (existingError) {
    console.error('[two-factor] existing state lookup failed:', existingError.message)
    return { ok: false, error: 'تعذر التحقق من حالة المصادقة الثنائية' }
  }
  if (existing?.enabled_at) {
    return {
      ok: false,
      error: 'المصادقة الثنائية مفعّلة بالفعل؛ أدخل الرمز الحالي لإيقافها قبل إعادة الإعداد',
    }
  }

  const secret = authenticator.generateSecret()
  let encryptedSecret: string
  try {
    encryptedSecret = encryptTwoFactorSecret(secret)
  } catch (error) {
    console.error(
      '[two-factor] encryption key unavailable or invalid:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return { ok: false, error: 'ميزة المصادقة الثنائية غير مهيأة آمنًا على الخادم' }
  }

  const otpauth = authenticator.keyuri(session.user.email ?? session.user.id, ISSUER, secret)

  let qr: string
  try {
    qr = await QRCode.toDataURL(otpauth, { width: 240, margin: 1 })
  } catch (error) {
    console.error(
      '[two-factor] QR generation failed:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return { ok: false, error: 'تعذر تجهيز رمز المصادقة الثنائية' }
  }

  if (existing) {
    // Conditional update prevents a concurrent verify request from being overwritten.
    const { data: updated, error } = await service
      .from('user_2fa')
      .update({ secret: encryptedSecret, backup_codes: [] })
      .eq('user_id', session.user.id)
      .is('enabled_at', null)
      .select('user_id')
      .maybeSingle()

    if (error || !updated) {
      console.error('[two-factor] pending setup update failed:', error?.message ?? 'state changed')
      return { ok: false, error: 'تغيرت حالة المصادقة الثنائية أثناء الإعداد. حاول مرة أخرى.' }
    }
  } else {
    // Insert-only avoids an upsert race overwriting a newly enabled factor.
    const { data: created, error } = await service
      .from('user_2fa')
      .insert({ user_id: session.user.id, secret: encryptedSecret, enabled_at: null })
      .select('user_id')
      .maybeSingle()

    if (error || !created) {
      console.error('[two-factor] pending setup insert failed:', error?.message ?? 'no row inserted')
      return { ok: false, error: 'تعذر حفظ إعداد المصادقة الثنائية. حاول مرة أخرى.' }
    }
  }

  return { ok: true, qr, secret }
}

// 2. Verify — confirm a code and generate one-time backup codes.
export async function verifyTwoFactor(code: string): Promise<VerifyResult> {
  if (!/^\d{6}$/.test(code)) return { ok: false, error: 'الكود لازم 6 أرقام' }

  const session = await getAuthenticatedUser()
  if (!session) return { ok: false, error: 'غير مصرح' }

  const limit = await checkTwoFactorLimit('verify', session.user.id)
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
    console.error('[two-factor] pending secret lookup failed:', rowError.message)
    return { ok: false, error: 'تعذر التحقق من إعداد المصادقة الثنائية' }
  }
  if (!row?.secret) return { ok: false, error: 'لم يتم التحضير' }
  if (row.enabled_at) return { ok: false, error: 'مفعّل بالفعل' }

  let plainSecret: string
  try {
    plainSecret = decryptTwoFactorSecret(row.secret)
  } catch (error) {
    console.error(
      '[two-factor] pending secret could not be decrypted:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return { ok: false, error: 'تعذر قراءة إعداد المصادقة الثنائية. راجع الدعم.' }
  }

  if (!authenticator.check(code, plainSecret)) {
    return { ok: false, error: 'كود غير صحيح' }
  }

  const plainCodes: string[] = []
  const hashedCodes: string[] = []
  for (let i = 0; i < 10; i++) {
    const plain = crypto.randomBytes(5).toString('hex').toUpperCase()
    plainCodes.push(plain)
    hashedCodes.push(crypto.createHash('sha256').update(plain).digest('hex'))
  }

  const { data: updated, error } = await service
    .from('user_2fa')
    .update({ enabled_at: new Date().toISOString(), backup_codes: hashedCodes })
    .eq('user_id', session.user.id)
    .eq('secret', row.secret)
    .is('enabled_at', null)
    .select('user_id')
    .maybeSingle()

  if (error || !updated) {
    console.error('[two-factor] activation write failed:', error?.message ?? 'no row updated')
    return { ok: false, error: 'تعذر تفعيل المصادقة الثنائية. حاول مرة أخرى.' }
  }

  revalidatePath('/admin/profile')
  revalidatePath('/account/security')
  return { ok: true, backup_codes: plainCodes }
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
