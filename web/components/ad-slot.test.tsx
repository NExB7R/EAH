import type { AnchorHTMLAttributes } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import AdSlot from './ad-slot'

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

vi.mock('./wm-image', () => ({
  default: () => <img alt="" data-testid="ad-image" />,
}))

const ad = {
  id: 'ad-1',
  title: 'عرض الافتتاح',
  image_url: null,
  link_url: null,
  business: null,
}

describe('AdSlot public link safety', () => {
  it('opens only validated HTTP(S) destinations as sponsored links', () => {
    render(
      <AdSlot
        ads={[{ ...ad, link_url: 'https://offers.example/spring' }]}
        variant="banner"
      />,
    )

    const link = screen.getByRole('link', { name: 'افتح الإعلان: عرض الافتتاح' })
    expect(link).toHaveAttribute('href', 'https://offers.example/spring')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link.getAttribute('rel')).toContain('sponsored')
    expect(screen.getByText('إعلان')).toBeInTheDocument()
  })

  it('does not render unsafe persisted destinations as clickable links', () => {
    render(<AdSlot ads={[{ ...ad, link_url: 'javascript:alert(1)' }]} />)

    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.getByRole('article', { name: 'إعلان: عرض الافتتاح' })).toBeInTheDocument()
  })

  it('falls back to the public activity when an ad destination is unsafe', () => {
    render(
      <AdSlot
        ads={[
          {
            ...ad,
            link_url: 'data:text/html,unsafe',
            business: { slug: 'local-store', name: 'متجر محلي' },
          },
        ]}
      />,
    )

    expect(
      screen.getByRole('link', { name: 'اعرف المزيد عن عرض الافتتاح لدى متجر محلي' }),
    ).toHaveAttribute('href', '/businesses/local-store')
  })

  it('omits an unsafe image URL from the public creative', () => {
    render(<AdSlot ads={[{ ...ad, image_url: 'javascript:alert(1)' }]} />)

    expect(screen.queryByTestId('ad-image')).not.toBeInTheDocument()
    expect(screen.getByLabelText('إعلان: عرض الافتتاح')).toBeInTheDocument()
  })
})
