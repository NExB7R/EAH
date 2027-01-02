import { beforeEach, describe, expect, it, vi } from 'vitest'
import { adjustTrust, togglePremium } from './actions'

const { requireAdminMock, createServiceClientMock } = vi.hoisted(() => ({
  requireAdminMock: vi.fn(),
  createServiceClientMock: vi.fn(),
}))

vi.mock('@/lib/auth/admin', () => ({
  requireAdmin: requireAdminMock,
}))

vi.mock('@/lib/supabase/service', () => ({
  createServiceClient: createServiceClientMock,
}))

vi.mock('@/lib/logging/audit', () => ({
  logAudit: vi.fn(),
}))

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}))

const ADMIN_ID = '11111111-1111-4111-8111-111111111111'
const TARGET_ID = '22222222-2222-4222-8222-222222222222'

function setupProtectedAdminTarget() {
  const profileLookup = vi.fn().mockResolvedValue({
    data: { id: TARGET_ID },
    error: null,
  })
  const roleLookup = vi.fn().mockResolvedValue({
    data: { role: 'super_admin' },
    error: null,
  })
  const serviceClient = {
    from: vi.fn((table: string) => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          maybeSingle: table === 'profiles' ? profileLookup : roleLookup,
        })),
      })),
    })),
  }

  requireAdminMock.mockResolvedValue({
    ok: true,
    role: 'super_admin',
    userId: ADMIN_ID,
    supabase: {},
  })
  createServiceClientMock.mockReturnValue(serviceClient)
  return { serviceClient, profileLookup, roleLookup }
}

describe('admin user score and premium actions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    requireAdminMock.mockResolvedValue({
      ok: true,
      role: 'super_admin',
      userId: ADMIN_ID,
      supabase: {},
    })
  })

  it('refuses to adjust participation score for the protected super admin', async () => {
    const { serviceClient, profileLookup, roleLookup } = setupProtectedAdminTarget()
    const formData = new FormData()
    formData.set('delta', '5')
    formData.set('reason', 'سبب اختبار واضح')

    await expect(adjustTrust(TARGET_ID, formData)).resolves.toEqual({
      ok: false,
      error: 'لا يمكن تنفيذ هذا الإجراء على حساب الإدارة المحمي',
    })

    expect(profileLookup).toHaveBeenCalledOnce()
    expect(roleLookup).toHaveBeenCalledOnce()
    expect(serviceClient.from).toHaveBeenCalledTimes(2)
  })

  it('refuses to toggle premium for the protected super admin', async () => {
    const { serviceClient, profileLookup, roleLookup } = setupProtectedAdminTarget()

    await expect(togglePremium(TARGET_ID)).resolves.toEqual({
      ok: false,
      error: 'لا يمكن تنفيذ هذا الإجراء على حساب الإدارة المحمي',
    })

    expect(profileLookup).toHaveBeenCalledOnce()
    expect(roleLookup).toHaveBeenCalledOnce()
    expect(serviceClient.from).toHaveBeenCalledTimes(2)
  })

  it('rejects malformed target IDs before creating a privileged client', async () => {
    const formData = new FormData()
    formData.set('delta', '5')
    formData.set('reason', 'سبب اختبار واضح')

    await expect(adjustTrust('not-a-uuid', formData)).resolves.toEqual({
      ok: false,
      error: 'معرّف المستخدم غير صحيح',
    })
    await expect(togglePremium('not-a-uuid')).resolves.toEqual({
      ok: false,
      error: 'معرّف المستخدم غير صحيح',
    })

    expect(createServiceClientMock).not.toHaveBeenCalled()
  })

  it('rejects self-targeting before creating a privileged client', async () => {
    const formData = new FormData()
    formData.set('delta', '5')
    formData.set('reason', 'سبب اختبار واضح')

    await expect(adjustTrust(ADMIN_ID, formData)).resolves.toEqual({
      ok: false,
      error: 'لا يمكن تعديل نقاط المشاركة لحسابك',
    })
    await expect(togglePremium(ADMIN_ID)).resolves.toEqual({
      ok: false,
      error: 'لا يمكن تغيير حالة التميز لحسابك',
    })

    expect(createServiceClientMock).not.toHaveBeenCalled()
  })

  it('does not create a privileged client when admin authorization fails', async () => {
    requireAdminMock.mockResolvedValue({ ok: false, error: 'غير مصرح' })
    const formData = new FormData()

    await expect(adjustTrust(TARGET_ID, formData)).resolves.toEqual({
      ok: false,
      error: 'غير مصرح',
    })
    await expect(togglePremium(TARGET_ID)).resolves.toEqual({
      ok: false,
      error: 'غير مصرح',
    })

    expect(createServiceClientMock).not.toHaveBeenCalled()
  })
})
