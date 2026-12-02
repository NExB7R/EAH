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
      ? ` لحد ${expiryDate.toLocaleDateString('ar-EG')}`
      : ''
  const statusLabel = standing.standing === 'suspended' ? 'موقوف' : 'مقيد'

  return `حسابك ${statusLabel} من التفاعل${expiry}. السبب: ${standing.reason ?? 'مخالفة الشروط'}`
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null
  return value as Record<string, unknown>
}

export async function checkCanInteract(userId: string): Promise<StandingCheck> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('can_interact', { p_user_id: userId })

  if (error || !data) {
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
}

