import { createClient } from '@/lib/supabase/server'

export type StandingCheck = {
  can: boolean
  standing: string
  reason: string | null
  expiresAt: string | null
}

export function getStandingErrorMessage(standing: StandingCheck): string {
  const expiryDate = standing.expiresAt ? new Date(standing.expiresAt) : null
  const expiry =
    expiryDate && Number.isFinite(expiryDate.getTime())
      ? ` لحد ${expiryDate.toLocaleDateString('ar-EG-u-nu-latn')}`
      : ''
  const statusLabel = standing.standing === 'suspended' ? 'موقوف' : 'مقيد'

  return `حسابك ${statusLabel} من التفاعل${expiry}. السبب: ${standing.reason ?? 'مخالفة الشروط'}`
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null
  return value as Record<string, unknown>
}

export async function checkCanInteract(userId: string): Promise<StandingCheck> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user || user.is_anonymous || user.id !== userId) {
      return {
        can: false,
        standing: 'restricted',
        reason: 'تعذر التحقق من حالة الالتزام',
        expiresAt: null,
      }
    }

    const { data, error } = await supabase.rpc('can_interact', { p_user_id: user.id })

    if (error || !data) {
      console.error('[standing] current-user lookup failed:', error?.message ?? 'empty response')
      return {
        can: false,
        standing: 'restricted',
        reason: 'تعذر التحقق من حالة الالتزام',
        expiresAt: null,
      }
    }

    const result = asRecord(data)
    if (!result) {
      return {
        can: false,
        standing: 'restricted',
        reason: 'استجابة حالة الالتزام غير صالحة',
        expiresAt: null,
      }
    }

    return {
      can: result.can === true,
      standing: typeof result.standing === 'string' ? result.standing : 'good',
      reason: typeof result.reason === 'string' ? result.reason : null,
      expiresAt: typeof result.expires_at === 'string' ? result.expires_at : null,
    }
  } catch (error) {
    console.error(
      '[standing] eligibility lookup rejected:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return {
      can: false,
      standing: 'restricted',
      reason: 'تعذر التحقق من حالة الالتزام',
      expiresAt: null,
    }
  }
}
