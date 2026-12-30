import { render, screen } from '@testing-library/react'
import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import MerchantDashboard from './page'

const mocks = vi.hoisted(() => ({
  getUserSession: vi.fn(),
  getMyBusiness: vi.fn(),
  getMerchantStats: vi.fn(),
  getMySubscription: vi.fn(),
  getMerchantOrderFlow: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error('REDIRECT:' + path)
  },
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

vi.mock('@/components/icons', () => {
  const EmptyIcon = () => null
  return {
    StoreIcon: EmptyIcon,
    CrownGoldIcon: EmptyIcon,
    FileTextIcon: EmptyIcon,
    StarIcon: EmptyIcon,
    ClockIcon: EmptyIcon,
    EyeIcon: EmptyIcon,
    ArrowLeftIcon: EmptyIcon,
    CheckCircleIcon: EmptyIcon,
    AlertIcon: EmptyIcon,
    GiftIcon: EmptyIcon,
    TagIcon: EmptyIcon,
    SettingsIcon: EmptyIcon,
    ShareIcon: EmptyIcon,
    SparklesIcon: EmptyIcon,
  }
})

vi.mock('@/lib/data/user', () => ({
  getUserSession: mocks.getUserSession,
}))

vi.mock('@/lib/data/merchant', () => ({
  getMyBusiness: mocks.getMyBusiness,
  getMerchantStats: mocks.getMerchantStats,
  getMySubscription: mocks.getMySubscription,
  getMerchantOrderFlow: mocks.getMerchantOrderFlow,
}))

vi.mock('@/lib/data/subscription-expiry', () => ({
  getSubscriptionExpiryState: () => ({ daysLeft: null, isExpired: false }),
}))

vi.mock('@/components/dashboard/stat-card', () => ({
  default: ({
    label,
    value,
    href,
  }: {
    label: string
    value: number | string
    href?: string
  }) =>
    href ? (
      <a href={href}>
        {label}: {String(value)}
      </a>
    ) : (
      <div>
        {label}: {String(value)}
      </div>
    ),
}))

const business = {
  id: 'business-1',
  slug: 'local-business',
  name: 'مخبز النور',
  is_published: true,
  rating_avg: 4.7,
  rating_count: 23,
}

const stats = {
  viewsToday: 12,
  viewsWeek: 70,
  viewsMonth: 240,
  ordersToday: 4,
  ordersWeek: 18,
  ordersTotal: 52,
  reviewsCount: 23,
}

const orderFlow = {
  pending: 3,
  in_progress: 2,
  avg_rating: 4.7,
  rated_count: 23,
}

async function renderDashboard() {
  const page = await MerchantDashboard()
  return render(page)
}

describe('merchant dashboard priorities', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.getUserSession.mockResolvedValue({ userId: 'user-1' })
    mocks.getMyBusiness.mockResolvedValue(business)
    mocks.getMerchantStats.mockResolvedValue(stats)
    mocks.getMySubscription.mockResolvedValue(null)
    mocks.getMerchantOrderFlow.mockResolvedValue(orderFlow)
  })

  it('puts actionable order flow before performance analytics', async () => {
    const { container } = await renderDashboard()

    const sections = Array.from(
      container.querySelectorAll('section[aria-labelledby]'),
    ).map((section) => section.getAttribute('aria-labelledby'))

    expect(sections.indexOf('merchant-orders-title')).toBeGreaterThanOrEqual(0)
    expect(sections.indexOf('merchant-performance-title')).toBeGreaterThanOrEqual(0)
    expect(sections.indexOf('merchant-orders-title')).toBeLessThan(
      sections.indexOf('merchant-performance-title'),
    )
    expect(screen.getByRole('group', { name: 'حالة النشاط وملخصه' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /معلقة الآن: 3/ })).toHaveAttribute(
      'href',
      '/merchant/orders',
    )
  })

  it('provides one named navigation landmark for merchant shortcuts', async () => {
    await renderDashboard()

    const navigation = screen.getByRole('navigation', { name: 'روابط إدارة النشاط' })
    expect(navigation.querySelectorAll('a')).toHaveLength(7)
    expect(screen.getByRole('link', { name: /العروض/ })).toHaveAttribute(
      'href',
      '/merchant/offers',
    )
  })

  it('keeps the registration state when the account has no owned business', async () => {
    mocks.getMyBusiness.mockResolvedValue(null)

    await renderDashboard()

    expect(screen.getByRole('heading', { name: 'لسه مسجلتش نشاط' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'سجّل نشاطك دلوقتي' })).toHaveAttribute(
      'href',
      '/merchant/apply',
    )
    expect(mocks.getMerchantStats).not.toHaveBeenCalled()
    expect(mocks.getMySubscription).not.toHaveBeenCalled()
  })
})
