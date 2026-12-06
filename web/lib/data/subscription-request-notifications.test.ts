import { beforeEach, describe, expect, it, vi } from 'vitest'
import { notifyAdminsOfSubscriptionRequest } from './subscription-request-notifications'

const { createServiceClientMock, createNotificationMock } = vi.hoisted(() => ({
  createServiceClientMock: vi.fn(),
  createNotificationMock: vi.fn(),
}))

vi.mock('server-only', () => ({}))
vi.mock('@/lib/supabase/service', () => ({
  createServiceClient: createServiceClientMock,
}))
vi.mock('@/lib/notifications/server', () => ({
  createNotification: createNotificationMock,
}))

function setupAdmins(
  admins: Array<{ user_id: string }> = [{ user_id: 'admin-1' }, { user_id: 'admin-2' }],
  error: { message: string } | null = null,
) {
  const eq = vi.fn().mockResolvedValue({ data: admins, error })
  const select = vi.fn().mockReturnValue({ eq })
  const from = vi.fn().mockReturnValue({ select })
  createServiceClientMock.mockReturnValue({ from })
  return { from, select, eq }
}

describe('notifyAdminsOfSubscriptionRequest', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    createNotificationMock.mockResolvedValue(undefined)
  })

  const input = {
    businessName: 'نشاط الاختبار',
    planName: 'مميز',
    priceEgp: 250,
  }

  it('notifies all admins independently after a request is saved', async () => {
    const { from, select, eq } = setupAdmins()

    await expect(notifyAdminsOfSubscriptionRequest(input)).resolves.toBeUndefined()

    expect(from).toHaveBeenCalledWith('user_roles')
    expect(select).toHaveBeenCalledWith('user_id')
    expect(eq).toHaveBeenCalledWith('role', 'super_admin')
    expect(createNotificationMock).toHaveBeenCalledTimes(2)
    expect(createNotificationMock).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'admin-1',
        title: 'طلب اشتراك جديد',
        body: 'نشاط الاختبار طلب "مميز" (250 ج.م)',
      }),
    )
  })

  it('does nothing when there are no admin accounts', async () => {
    setupAdmins([])
    await expect(notifyAdminsOfSubscriptionRequest(input)).resolves.toBeUndefined()
    expect(createNotificationMock).not.toHaveBeenCalled()
  })

  it('does not throw when the admin lookup returns an error', async () => {
    setupAdmins([], { message: 'permission denied' })
    await expect(notifyAdminsOfSubscriptionRequest(input)).resolves.toBeUndefined()
    expect(createNotificationMock).not.toHaveBeenCalled()
  })

  it('does not throw when the service client cannot be created', async () => {
    createServiceClientMock.mockImplementation(() => {
      throw new Error('service client unavailable')
    })
    await expect(notifyAdminsOfSubscriptionRequest(input)).resolves.toBeUndefined()
  })

  it('uses all-settled delivery so one failed notification does not cancel others', async () => {
    setupAdmins([
      { user_id: 'admin-1' },
      { user_id: 'admin-2' },
      { user_id: 'admin-3' },
    ])
    createNotificationMock.mockImplementation(async ({ userId }: { userId: string }) => {
      if (userId === 'admin-2') throw new Error('push unavailable')
    })

    await expect(notifyAdminsOfSubscriptionRequest(input)).resolves.toBeUndefined()
    expect(createNotificationMock).toHaveBeenCalledTimes(3)
  })
})
