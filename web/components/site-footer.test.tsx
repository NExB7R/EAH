import type { AnchorHTMLAttributes } from 'react'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import SiteFooter from './site-footer'

const { getPublicContactSettingsMock } = vi.hoisted(() => ({
  getPublicContactSettingsMock: vi.fn(),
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
  getPublicContactSettings: getPublicContactSettingsMock,
}))

beforeEach(() => {
  getPublicContactSettingsMock.mockResolvedValue({
    enabled: false,
    whatsappChannelUrl: null,
    facebookUrl: null,
    supportWhatsappUrl: null,
  })
})

describe('SiteFooter mobile navigation', () => {
  it('keeps Palestine, the signature, and copyright together in a separate bottom band', async () => {
    render(await SiteFooter())

    const brandBand = screen.getByTestId('footer-brand-band')
    expect(within(brandBand).getByTestId('palestine-heart')).toBeInTheDocument()
    expect(within(brandBand).getByTestId('footer-signature')).toBeInTheDocument()
    expect(within(brandBand).getByText('حقوق النشر EAH')).toBeInTheDocument()
  })

  it('keeps the footer visible when public contact settings are unavailable', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    getPublicContactSettingsMock.mockRejectedValueOnce(new Error('contact settings unavailable'))

    render(await SiteFooter())

    expect(screen.getByTestId('footer-brand-band')).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'روابط الفوتر' })).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'قنوات التواصل الرسمية' })).toBeNull()

    errorSpy.mockRestore()
  })

  it('keeps every footer destination available in collapsible mobile groups', async () => {
    render(await SiteFooter())

    const mobileNav = screen.getByRole('navigation', { name: 'روابط المنصة' })
    const buyerTitle = within(mobileNav).getByText('للمستخدمين')
    const buyerGroup = buyerTitle.closest('details')

    expect(buyerGroup).not.toBeNull()
    expect(buyerGroup).not.toHaveAttribute('open')
    fireEvent.click(buyerTitle)
    expect(buyerGroup).toHaveAttribute('open')
    expect(
      within(buyerGroup as HTMLElement).getByRole('link', { name: 'استكشف الأنشطة' }),
    ).toHaveAttribute('href', '/explore')
  })

  it('uses the approved label for activity owners', async () => {
    render(await SiteFooter())

    const mobileNav = screen.getByRole('navigation', { name: 'روابط المنصة' })
    expect(within(mobileNav).getByText('لأصحاب الأنشطة')).toBeInTheDocument()
  })

  it('shows unconfigured channels as disabled placeholders when public contacts are enabled', async () => {
    getPublicContactSettingsMock.mockResolvedValue({
      enabled: true,
      whatsappChannelUrl: 'https://whatsapp.com/channel/eah',
      facebookUrl: null,
      supportWhatsappUrl: null,
    })

    render(await SiteFooter())

    const contacts = screen.getByRole('group', { name: 'قنوات التواصل الرسمية' })
    expect(contacts).not.toHaveAttribute('hidden')
    expect(within(contacts).getAllByText('قريبًا')).toHaveLength(2)
    expect(within(contacts).getByRole('link', { name: /قناة واتساب الرسمية/ })).toHaveAttribute(
      'href',
      'https://whatsapp.com/channel/eah',
    )
    expect(within(contacts).getByRole('link', { name: /قناة واتساب الرسمية/ })).toHaveAttribute(
      'rel',
      'noopener noreferrer',
    )
  })

  it('hides all contact channels when the public contact setting is disabled', async () => {
    getPublicContactSettingsMock.mockResolvedValue({
      enabled: false,
      whatsappChannelUrl: null,
      facebookUrl: null,
      supportWhatsappUrl: null,
    })

    const { container } = render(await SiteFooter())
    const contacts = container.querySelector('[aria-label="قنوات التواصل الرسمية"]')

    expect(contacts).toBeNull()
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
