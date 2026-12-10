import type { AnchorHTMLAttributes } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import MobileAppNavigation from './mobile-app-navigation'
import type { UserSession } from '@/lib/data/user'

const navigationState = vi.hoisted(() => ({
  pathname: '/explore',
  search: '',
}))

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}))

vi.mock('next/navigation', () => ({
  usePathname: () => navigationState.pathname,
  useSearchParams: () => new URLSearchParams(navigationState.search),
}))

const session = (role: string): UserSession =>
  ({
    userId: 'user-1',
    role: role as UserSession['role'],
    displayName: 'اختبار',
    avatarUrl: null,
  }) as UserSession

describe('MobileAppNavigation', () => {
  it('shows four primary public destinations and one More action', () => {
    navigationState.pathname = '/explore'
    navigationState.search = ''
    render(<MobileAppNavigation session={null} />)

    expect(screen.getByRole('navigation', { name: 'التنقل السريع' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'الرئيسية' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'اكتشف' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'قريب منك' })).toHaveAttribute('href', '/nearby')
    expect(screen.getByRole('link', { name: 'العروض' })).toHaveAttribute('href', '/offers')
    expect(screen.queryByRole('link', { name: 'حسابي' })).not.toBeInTheDocument()

    const menuButton = screen.getByRole('button', { name: 'فتح القائمة الرئيسية' })
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(menuButton).not.toHaveAttribute('aria-controls')

    const openMenu = vi.fn()
    window.addEventListener('eah:open-menu', openMenu)
    fireEvent.click(menuButton)
    window.removeEventListener('eah:open-menu', openMenu)
    expect(openMenu).toHaveBeenCalledTimes(1)

    fireEvent(
      window,
      new CustomEvent('eah:menu-state', { detail: { open: true } }),
    )
    expect(menuButton).toHaveAttribute('aria-expanded', 'true')
    expect(menuButton).toHaveAttribute('aria-controls', 'eah-menu-drawer')

    fireEvent(
      window,
      new CustomEvent('eah:menu-state', { detail: { open: false } }),
    )
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(menuButton).not.toHaveAttribute('aria-controls')
  })

  it('uses dedicated admin destinations inside the admin workspace', () => {
    navigationState.pathname = '/admin/businesses/new'
    navigationState.search = ''
    render(<MobileAppNavigation session={session('super_admin')} />)

    expect(screen.getByRole('navigation', { name: 'تنقل الأدمن السريع' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'لوحة التحكم' })).toHaveAttribute('href', '/admin')
    expect(screen.getByRole('link', { name: 'الأنشطة' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'الطلبات' })).toHaveAttribute('href', '/admin/orders')
    expect(screen.getByRole('link', { name: 'الإعلانات' })).toHaveAttribute('href', '/admin/ads')
  })

  it('uses dedicated seller destinations inside the seller workspace', () => {
    navigationState.pathname = '/merchant/orders/settings'
    navigationState.search = ''
    render(<MobileAppNavigation session={session('merchant')} />)

    expect(screen.getByRole('navigation', { name: 'تنقل البايع السريع' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'مساحتي' })).toHaveAttribute('href', '/merchant')
    expect(screen.getByRole('link', { name: 'النشاط' })).toHaveAttribute('href', '/merchant/business')
    expect(screen.getByRole('link', { name: 'الطلبات' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'الإعلانات' })).toHaveAttribute('href', '/merchant/ads')
  })

  it('preserves QA preview queries for an authenticated admin browsing public pages', () => {
    navigationState.pathname = '/explore'
    navigationState.search = 'qaPreview=1'
    render(<MobileAppNavigation session={session('super_admin')} />)

    expect(screen.getByRole('link', { name: 'الرئيسية' })).toHaveAttribute('href', '/?qaPreview=1')
    expect(screen.getByRole('link', { name: 'اكتشف' })).toHaveAttribute('href', '/explore?qaPreview=1')
    expect(screen.getByRole('link', { name: 'قريب منك' })).toHaveAttribute('href', '/nearby?qaPreview=1')
    expect(screen.getByRole('link', { name: 'العروض' })).toHaveAttribute('href', '/offers?qaPreview=1')
  })

  it('does not propagate QA preview queries to non-admin users', () => {
    navigationState.pathname = '/explore'
    navigationState.search = 'qaPreview=1'
    render(<MobileAppNavigation session={session('customer')} />)

    expect(screen.getByRole('link', { name: 'الرئيسية' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'اكتشف' })).toHaveAttribute('href', '/explore')
    expect(screen.getByRole('link', { name: 'قريب منك' })).toHaveAttribute('href', '/nearby')
    expect(screen.getByRole('link', { name: 'العروض' })).toHaveAttribute('href', '/offers')
  })
})