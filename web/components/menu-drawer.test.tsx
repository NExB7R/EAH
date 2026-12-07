import type { AnchorHTMLAttributes } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import MenuDrawer from './menu-drawer'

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
  usePathname: () => '/trust',
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn() }),
}))

vi.mock('./logo', () => ({
  default: () => <span aria-label="EAH">EAH</span>,
}))

vi.mock('./global-share-action', () => ({
  default: () => null,
}))

describe('MenuDrawer trust navigation', () => {
  it('places public trust standards with EAH information', () => {
    render(
      <MenuDrawer
        open
        onClose={vi.fn()}
        session={null}
        contactLinks={{
          enabled: false,
          supportWhatsappUrl: null,
          whatsappChannelUrl: null,
          facebookUrl: null,
        }}
      />,
    )

    const trustLink = screen.getByRole('link', { name: 'معايير الثقة والتوثيق' })

    expect(trustLink).toHaveAttribute('href', '/trust')
    expect(trustLink).toHaveAttribute('aria-current', 'page')
    expect(trustLink.closest('ul')?.textContent).toContain('مين إحنا')
    expect(trustLink.closest('ul')?.textContent).toContain('مركز المساعدة')
    expect(screen.queryByText('الثقة والشفافية')).not.toBeInTheDocument()
  })
})


describe('MenuDrawer public utility navigation', () => {
  it('exposes phone search and the help center from the drawer', () => {
    render(
      <MenuDrawer
        open
        onClose={vi.fn()}
        session={null}
        contactLinks={{
          enabled: false,
          supportWhatsappUrl: null,
          whatsappChannelUrl: null,
          facebookUrl: null,
        }}
      />,
    )

    expect(screen.getByRole('link', { name: 'ابحث برقم' })).toHaveAttribute('href', '/find')
    expect(screen.getByRole('link', { name: 'مركز المساعدة' })).toHaveAttribute('href', '/help')
  })
})
