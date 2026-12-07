import type { AnchorHTMLAttributes } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import MobileAppNavigation from './mobile-app-navigation'
import type { UserSession } from '@/lib/data/user'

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

const mockPathname = vi.fn(() => '/explore')
vi.mock('next/navigation', () => ({
  usePathname: () => mockPathname(),
}))

const session = (role: string): UserSession => ({
  userId: 'user-1',
  role: role as UserSession['role'],
  displayName: 'اختبار',
  avatarUrl: null,
  isVerified: false,
  isPaidMember: false,
  notifCount: 0,
})

describe('MobileAppNavigation', () => {
  it('exposes the five primary mobile destinations and marks the current page', () => {
    mockPathname.mockReturnValue('/explore')

    render(<MobileAppNavigation session={null} />)

    expect(screen.getByRole('navigation', { name: 'التنقل السريع' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'الرئيسية' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'اكتشف' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'قريب منك' })).toHaveAttribute('href', '/nearby')
    expect(screen.getByRole('link', { name: 'العروض' })).toHaveAttribute('href', '/offers')
    expect(screen.getByRole('link', { name: 'دخول' })).toHaveAttribute('href', '/auth')
  })

  it('routes the final destination to the correct workspace by role', () => {
    mockPathname.mockReturnValue('/')

    const { rerender } = render(<MobileAppNavigation session={session('customer')} />)
    expect(screen.getByRole('link', { name: 'حسابي' })).toHaveAttribute('href', '/account')

    rerender(<MobileAppNavigation session={session('merchant')} />)
    expect(screen.getByRole('link', { name: 'البايع' })).toHaveAttribute('href', '/merchant')

    rerender(<MobileAppNavigation session={session('super_admin')} />)
    expect(screen.getByRole('link', { name: 'الأدمن' })).toHaveAttribute('href', '/admin')
  })
})
