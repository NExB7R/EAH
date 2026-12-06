import { describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))
import { getInAppOrderAvailableBusinessIds } from './in-app-order-availability'
import type { InAppOrderBusinessCandidate } from './in-app-order-availability-core'
import type { createServiceClient } from '@/lib/supabase/service'

const businesses: InAppOrderBusinessCandidate[] = [
  {
    id: 'business-1',
    accepts_online_orders: true,
    owner_profile_id: 'seller-1',
  },
]

const settings = [
  {
    business_id: 'business-1',
    orders_enabled: true,
    deadline_minutes: 10,
    delivery_eta_minutes: 30,
    offline_mode: false,
    offline_until: null,
    suspended_until: null,
  },
]

function makeSupabase({
  roles = [{ user_id: 'seller-1', role: 'merchant' }],
  settingsRows = settings,
  roleError = null,
  settingsError = null,
}: {
  roles?: Array<{ user_id: string; role: string }>
  settingsRows?: typeof settings
  roleError?: { message: string } | null
  settingsError?: { message: string } | null
} = {}) {
  const settingsIn = vi.fn().mockResolvedValue({ data: settingsRows, error: settingsError })
  const roleIn = vi.fn().mockResolvedValue({ data: roles, error: roleError })
  const settingsSelect = vi.fn().mockReturnValue({ in: settingsIn })
  const roleSelect = vi.fn().mockReturnValue({ in: roleIn })
  const from = vi.fn((table: string) => {
    if (table === 'merchant_order_settings') return { select: settingsSelect }
    if (table === 'user_roles') return { select: roleSelect }
    throw new Error(`Unexpected table: ${table}`)
  })
  const supabase = { from } as unknown as ReturnType<typeof createServiceClient>
  return { supabase, from, settingsIn, roleIn }
}

describe('getInAppOrderAvailableBusinessIds owner-role isolation', () => {
  it('returns an available activity only when its linked account has the merchant role', async () => {
    const { supabase, from, roleIn } = makeSupabase()

    await expect(getInAppOrderAvailableBusinessIds(supabase, businesses, 0)).resolves.toEqual(
      new Set(['business-1']),
    )
    expect(from).toHaveBeenCalledWith('merchant_order_settings')
    expect(from).toHaveBeenCalledWith('user_roles')
    expect(roleIn).toHaveBeenCalledWith('user_id', ['seller-1'])
  })

  it.each(['customer', 'super_admin'])(
    'does not expose order availability when the activity owner role is %s',
    async (role) => {
      const { supabase } = makeSupabase({
        roles: [{ user_id: 'seller-1', role }],
      })

      await expect(getInAppOrderAvailableBusinessIds(supabase, businesses, 0)).resolves.toEqual(
        new Set(),
      )
    },
  )

  it('fails closed when the owner has no role row', async () => {
    const { supabase } = makeSupabase({ roles: [] })

    await expect(getInAppOrderAvailableBusinessIds(supabase, businesses, 0)).resolves.toEqual(
      new Set(),
    )
  })

  it('fails closed when either owner-role or order-settings lookup fails', async () => {
    const { supabase: roleFailure } = makeSupabase({
      roleError: { message: 'role read denied' },
    })
    await expect(
      getInAppOrderAvailableBusinessIds(roleFailure, businesses, 0),
    ).resolves.toEqual(new Set())

    const { supabase: settingsFailure } = makeSupabase({
      settingsError: { message: 'settings read denied' },
    })
    await expect(
      getInAppOrderAvailableBusinessIds(settingsFailure, businesses, 0),
    ).resolves.toEqual(new Set())
  })

  it('skips all database reads when there are no eligible candidates', async () => {
    const { supabase, from } = makeSupabase()

    await expect(
      getInAppOrderAvailableBusinessIds(
        supabase,
        [{ id: 'business-1', accepts_online_orders: false, owner_profile_id: 'seller-1' }],
        0,
      ),
    ).resolves.toEqual(new Set())
    expect(from).not.toHaveBeenCalled()
  })
})
