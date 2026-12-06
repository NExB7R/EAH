import { createClient } from '@/lib/supabase/server'

// ═══════════════════════════════════════════════════════════
// EAH — Admin Authorization
//   • مصدر واحد: user_roles (مش profiles.role)
//   • SECURITY: reads own role only
// ═══════════════════════════════════════════════════════════

export type AdminContext =
  | {
      ok: true
      supabase: Awaited<ReturnType<typeof createClient>>
      userId: string
      role: 'super_admin'
    }
  | { ok: false; error: string }

export async function requireAdmin(): Promise<AdminContext> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError) {
      console.error('[requireAdmin] authentication lookup failed:', authError.message)
      return { ok: false, error: 'تعذر التحقق من الصلاحيات' }
    }

    if (!user || user.is_anonymous) return { ok: false, error: 'غير مصرح' }

    const { data: row, error } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .maybeSingle()

    if (error) {
      console.error('[requireAdmin] role lookup failed:', error.message)
      return { ok: false, error: 'تعذر التحقق من الصلاحيات' }
    }

    if (row?.role !== 'super_admin') {
      return { ok: false, error: 'غير مصرح' }
    }

    return {
      ok: true,
      supabase,
      userId: user.id,
      role: 'super_admin',
    }
  } catch (error) {
    console.error(
      '[requireAdmin] authorization lookup rejected:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return { ok: false, error: 'تعذر التحقق من الصلاحيات' }
  }
}
