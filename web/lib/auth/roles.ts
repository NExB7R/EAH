import { createClient } from '@/lib/supabase/server'
import { normalizeAppRole, settledValue } from '@/lib/data/session-core'

// ═══════════════════════════════════════════════════════════
// EAH — Roles (Central Authority)
// The stored account role is independent from business ownership.
// ═══════════════════════════════════════════════════════════

export type Role = 'guest' | 'customer' | 'merchant' | 'super_admin'

export type RoleContext = {
  role: Role
  userId: string | null
  isAdmin: boolean
  isMerchant: boolean
  hasBusiness: boolean
}

export async function getRoleContext(): Promise<RoleContext> {
  let supabase: Awaited<ReturnType<typeof createClient>>
  try {
    supabase = await createClient()
  } catch (error) {
    console.error(
      '[roles] Supabase client unavailable:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return { role: 'guest', userId: null, isAdmin: false, isMerchant: false, hasBusiness: false }
  }

  let authResult: Awaited<ReturnType<typeof supabase.auth.getUser>>
  try {
    authResult = await supabase.auth.getUser()
  } catch (error) {
    console.error(
      '[roles] authentication lookup rejected:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return { role: 'guest', userId: null, isAdmin: false, isMerchant: false, hasBusiness: false }
  }

  if (authResult.error) {
    console.error('[roles] authentication lookup failed:', authResult.error.message)
    return { role: 'guest', userId: null, isAdmin: false, isMerchant: false, hasBusiness: false }
  }

  const user = authResult.data.user
  if (!user || user.is_anonymous) {
    return { role: 'guest', userId: null, isAdmin: false, isMerchant: false, hasBusiness: false }
  }

  const [roleResult, businessResult] = await Promise.allSettled([
    supabase.from('user_roles').select('role').eq('user_id', user.id).maybeSingle(),
    supabase.from('businesses').select('id').eq('owner_profile_id', user.id).limit(1).maybeSingle(),
  ])

  if (roleResult.status === 'rejected') {
    console.error(
      '[roles] role lookup rejected:',
      roleResult.reason instanceof Error ? roleResult.reason.message : 'unknown error',
    )
  } else if (roleResult.value.error) {
    console.error('[roles] role lookup failed:', roleResult.value.error.message)
  }

  if (businessResult.status === 'rejected') {
    console.error(
      '[roles] business lookup rejected:',
      businessResult.reason instanceof Error ? businessResult.reason.message : 'unknown error',
    )
  } else if (businessResult.value.error) {
    console.error('[roles] business lookup failed:', businessResult.value.error.message)
  }

  // Role lookup failure is deliberately the least-privileged registered role.
  // A linked business is separate and can never promote the account role.
  const role = normalizeAppRole(
    settledValue(roleResult)?.data?.role,
  ) as Role
  const business = settledValue(businessResult)?.data ?? null

  return {
    role,
    userId: user.id,
    isAdmin: role === 'super_admin',
    isMerchant: role === 'merchant',
    hasBusiness: !!business,
  }
}

export function getRedirectForRole(role: Role, pathname: string): string | null {
  if (role === 'super_admin') {
    // استثناء: الأدمن يقدر يعدل بروفايله
    if (pathname.startsWith('/account/edit')) return null
    if (pathname.startsWith('/account') || pathname.startsWith('/merchant')) {
      return '/admin'
    }
    return null
  }
  if (role === 'customer' || role === 'guest') {
    if (pathname.startsWith('/merchant') && !pathname.startsWith('/merchant/apply')) {
      return '/merchant/apply'
    }
  }
  return null
}
