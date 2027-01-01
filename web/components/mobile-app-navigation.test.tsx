import type { AnchorHTMLAttributes } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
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
  it('shows four public destinations and a single EAH AI action', () => {
    navigationState.pathname = '/explore'
    navigationState.search = ''
    render(<MobileAppNavigation session={null} />)

    expect(screen.getByRole('navigation', { name: 'التنقل السريع' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'الرئيسية' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'اكتشف' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'قريب' })).toHaveAttribute('href', '/nearby')
    expect(screen.getByRole('link', { name: 'العروض' })).toHaveAttribute('href', '/offers')
    expect(screen.queryByRole('link', { name: 'حسابي' })).not.toBeInTheDocument()

    const assistantButton = screen.getByRole('button', { name: 'فتح EAH AI' })
    expect(assistantButton).toHaveAttribute('aria-expanded', 'false')
    expect(assistantButton).not.toHaveAttribute('aria-controls')

    const openAssistant = vi.fn()
    window.addEventListener('eah:open-ai', openAssistant)
    fireEvent.click(assistantButton)
    window.removeEventListener('eah:open-ai', openAssistant)
    expect(openAssistant).toHaveBeenCalledTimes(1)

    act(() => {
      window.dispatchEvent(new CustomEvent('eah:ai-state', { detail: { open: true } }))
    })
    expect(assistantButton).toHaveAttribute('aria-expanded', 'true')
    expect(assistantButton).toHaveAttribute('aria-controls', 'eah-ai-dialog')

    act(() => {
      window.dispatchEvent(new CustomEvent('eah:ai-state', { detail: { open: false } }))
    })
    expect(assistantButton).toHaveAttribute('aria-expanded', 'false')
    expect(assistantButton).not.toHaveAttribute('aria-controls')
  })

  it('hides the AI action and fills four columns when the feature is disabled', () => {
    navigationState.pathname = '/'
    navigationState.search = ''
    render(<MobileAppNavigation session={null} aiEnabled={false} />)

    expect(screen.queryByRole('button', { name: 'فتح EAH AI' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'الرئيسية' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'اكتشف' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'قريب' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'العروض' })).toBeInTheDocument()
  })

  it('uses dedicated admin destinations inside the admin workspace', () => {
    navigationState.pathname = '/admin/businesses/new'
    navigationState.search = ''
    render(<MobileAppNavigation session={session('super_admin')} />)

    expect(screen.getByRole('navigation', { name: 'التنقل السريع للإدارة' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'الرئيسية' })).toHaveAttribute('href', '/admin')
    expect(screen.getByRole('link', { name: 'الأنشطة' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'المستخدمون' })).toHaveAttribute('href', '/admin/users')
    expect(screen.getByRole('link', { name: 'الطلبات' })).toHaveAttribute('href', '/admin/orders')
  })

  it('uses dedicated seller destinations inside the seller workspace', () => {
    navigationState.pathname = '/merchant/orders/settings'
    navigationState.search = ''
    render(<MobileAppNavigation session={session('merchant')} />)

    expect(screen.getByRole('navigation', { name: 'تنقل صاحب النشاط السريع' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'مساحتي' })).toHaveAttribute('href', '/merchant')
    expect(screen.getByRole('link', { name: 'النشاط' })).toHaveAttribute(
      'href',
      '/merchant/business',
    )
    expect(screen.getByRole('link', { name: 'الطلبات' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'الإعلانات' })).toHaveAttribute('href', '/merchant/ads')
  })

  it('preserves QA preview queries for an authenticated admin browsing public pages', () => {
    navigationState.pathname = '/explore'
    navigationState.search = 'qaPreview=1'
    render(<MobileAppNavigation session={session('super_admin')} />)

    expect(screen.getByRole('link', { name: 'الرئيسية' })).toHaveAttribute('href', '/?qaPreview=1')
    expect(screen.getByRole('link', { name: 'اكتشف' })).toHaveAttribute(
      'href',
      '/explore?qaPreview=1',
    )
    expect(screen.getByRole('link', { name: 'قريب' })).toHaveAttribute(
      'href',
      '/nearby?qaPreview=1',
    )
    expect(screen.getByRole('link', { name: 'العروض' })).toHaveAttribute(
      'href',
      '/offers?qaPreview=1',
    )
  })

  it('does not propagate QA preview queries to non-admin users', () => {
    navigationState.pathname = '/explore'
    navigationState.search = 'qaPreview=1'
    render(<MobileAppNavigation session={session('customer')} />)

    expect(screen.getByRole('link', { name: 'الرئيسية' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'اكتشف' })).toHaveAttribute('href', '/explore')
    expect(screen.getByRole('link', { name: 'قريب' })).toHaveAttribute('href', '/nearby')
    expect(screen.getByRole('link', { name: 'العروض' })).toHaveAttribute('href', '/offers')
  })
})
