import type { AnchorHTMLAttributes } from 'react'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import SiteFooter from './site-footer'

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

vi.mock('./secondary-hero', () => ({ default: () => <div data-testid="footer-hero" /> }))
vi.mock('./signature', () => ({ default: () => <div data-testid="footer-signature" /> }))
vi.mock('./palestine-heart', () => ({ default: () => <div data-testid="palestine-heart" /> }))
vi.mock('@/lib/navigation/public-chrome', () => ({
  shouldRenderPublicChrome: vi.fn(async () => true),
}))
vi.mock('@/lib/data/app-texts', () => ({
  getAppTexts: vi.fn(async () => ({ footer_copyright: 'حقوق النشر EAH' })),
}))
vi.mock('@/lib/data/site-settings', () => ({
  getPublicContactSettings: vi.fn(async () => ({
    whatsappChannelUrl: null,
    facebookUrl: null,
    supportWhatsappUrl: null,
  })),
}))

describe('SiteFooter mobile navigation', () => {
  it('keeps every footer destination available in collapsible mobile groups', async () => {
    render(await SiteFooter())

    const mobileNav = screen.getByRole('navigation', { name: 'روابط المنصة' })
    const buyerTitle = within(mobileNav).getByText('للمشتري')
    const buyerGroup = buyerTitle.closest('details')

    expect(buyerGroup).not.toBeNull()
    expect(buyerGroup).not.toHaveAttribute('open')
    expect(
      within(buyerGroup as HTMLElement).queryByRole('link', { name: 'استكشف الأنشطة' }),
    ).not.toBeInTheDocument()

    fireEvent.click(buyerTitle)
    expect(buyerGroup).toHaveAttribute('open')
    expect(within(buyerGroup as HTMLElement).getByRole('link', { name: 'استكشف الأنشطة' }))
      .toHaveAttribute('href', '/explore')
  })

  it('retains the full desktop link navigation for wider layouts', async () => {
    render(await SiteFooter())

    const desktopNav = screen.getByRole('navigation', { name: 'روابط الفوتر' })
    expect(within(desktopNav).getByRole('link', { name: 'الخصوصية' })).toHaveAttribute(
      'href',
      '/privacy',
    )
  })
})
