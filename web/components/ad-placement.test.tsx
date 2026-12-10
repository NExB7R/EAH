import type { AnchorHTMLAttributes } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import AdPlacement from './ad-placement'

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

const slot = {
  id: 'slot-1',
  code: 'home_banner',
  name_ar: 'بانر الرئيسية',
  description: 'بانر بعد قسم الترند',
}

describe('AdPlacement availability messaging', () => {
  it('describes the configured placement without promising immediate booking availability', () => {
    render(<AdPlacement slot={slot} ads={[]} />)

    expect(
      screen.getByRole('complementary', { name: 'موضع إعلاني داخل EAH: بانر الرئيسية' }),
    ).toBeInTheDocument()
    expect(screen.getByText('مساحة إعلانية داخل EAH')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'أماكن الإعلان والأسعار' }),
    ).toHaveAttribute('href', '/advertise')
    expect(screen.queryByText('مساحة متاحة للمعلنين')).not.toBeInTheDocument()
  })

  it('shows a disabled status instead of a booking link when the placement is not configured', () => {
    render(<AdPlacement slot={slot} ads={[]} isConfigured={false} />)

    expect(screen.getByRole('status')).toHaveTextContent('المساحة غير مفعّلة حاليًا')
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('does not invent a placeholder for an unknown slot code', () => {
    const { container } = render(
      <AdPlacement slot={{ ...slot, code: 'unknown_slot' }} ads={[]} />,
    )

    expect(container).toBeEmptyDOMElement()
  })
})
