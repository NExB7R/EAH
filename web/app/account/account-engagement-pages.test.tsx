import { render, screen } from '@testing-library/react'
import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { getSession, getFavorites, getFollowing, getNotifications, featureEnabled } = vi.hoisted(
  () => ({
    getSession: vi.fn(),
    getFavorites: vi.fn(),
    getFollowing: vi.fn(),
    getNotifications: vi.fn(),
    featureEnabled: vi.fn(),
  }),
)

vi.mock('next/navigation', () => ({
  redirect: vi.fn(),
}))

vi.mock('@/lib/data/user', () => ({
  getUserSession: getSession,
}))

vi.mock('@/lib/data/account', () => ({
  getFavorites,
  getFollowing,
  getNotifications,
}))

vi.mock('@/lib/features', () => ({
  isFeatureEnabled: featureEnabled,
}))

vi.mock('@/components/account-page-header', () => ({
  default: ({ title, description }: { title: string; description: string }) => (
    <header>
      <h1>{title}</h1>
      <p>{description}</p>
    </header>
  ),
}))

vi.mock('@/components/empty-state', () => ({
  default: ({ title }: { title: string }) => <p>{title}</p>,
}))

vi.mock('@/components/business-card', () => ({
  default: ({ business }: { business: { name: string } }) => <article>{business.name}</article>,
}))

vi.mock('@/components/push-toggle', () => ({
  default: () => <button>إشعارات الجهاز</button>,
}))

vi.mock('@/components/icons', () => ({
  BellIcon: () => <svg aria-hidden="true" />,
  CrownGoldIcon: () => <svg aria-hidden="true" />,
  StoreIcon: () => <svg aria-hidden="true" />,
}))

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    ...props
  }: {
    href: string
    children: ReactNode
  } & AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}))

import FavoritesPage from './favorites/page'
import FollowingPage from './following/page'
import NotificationsPage from './notifications/page'

const session = { userId: 'user-1', role: 'customer' }
const business = { id: 'business-1', name: 'نشاط محلي' }

describe('customer account engagement pages', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getSession.mockResolvedValue(session)
    getFavorites.mockResolvedValue([])
    getFollowing.mockResolvedValue([])
    getNotifications.mockResolvedValue([])
    featureEnabled.mockResolvedValue(false)
  })

  it('renders favorites as a named list with published activity items', async () => {
    getFavorites.mockResolvedValue([{ id: 'business-1', business }])

    render(await FavoritesPage())

    const list = screen.getByRole('list', { name: 'الأنشطة المحفوظة' })
    expect(list).toBeInTheDocument()
    expect(screen.getByRole('listitem')).toContainElement(screen.getByRole('article'))
    expect(screen.getByRole('heading', { name: 'المفضلات' })).toBeInTheDocument()
  })

  it('renders following activities in a separate named collection', async () => {
    getFollowing.mockResolvedValue([{ id: 'business-1', business }])

    render(await FollowingPage())

    expect(screen.getByRole('list', { name: 'الأنشطة التي تتابعها' })).toBeInTheDocument()
    expect(screen.getByRole('article')).toHaveTextContent('نشاط محلي')
  })

  it('announces unread status and exposes machine-readable Arabic dates', async () => {
    getNotifications.mockResolvedValue([
      {
        id: 'notification-1',
        notification_type: 'order',
        title: 'طلب جديد',
        body: 'وصل طلبك',
        deep_link: '/merchant/orders',
        read_at: null,
        created_at: '2026-12-30T09:30:00.000Z',
      },
      {
        id: 'notification-2',
        notification_type: 'announcement',
        title: 'تحديث المنصة',
        body: 'تم تحسين تجربة الاستخدام',
        deep_link: null,
        read_at: '2026-12-30T10:00:00.000Z',
        created_at: '2026-12-29T09:30:00.000Z',
      },
    ])

    render(await NotificationsPage())

    expect(screen.getByRole('heading', { name: 'الإشعارات' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'إشعار غير مقروء: طلب جديد' })).toHaveAttribute(
      'href',
      '/merchant/orders',
    )
    expect(screen.getByText('غير مقروء')).toBeInTheDocument()
    expect(screen.getByText('مقروء')).toBeInTheDocument()
    expect(screen.getAllByText(/ديسمبر|ديسمب/).length).toBeGreaterThan(0)
    expect(screen.getByText('طلب جديد').closest('a')).toBeInTheDocument()
  })
})
