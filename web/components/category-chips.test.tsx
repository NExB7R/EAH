import type { AnchorHTMLAttributes } from 'react'
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import CategoryChips, { CategoryChipsFallback } from './category-chips'
import { getApprovedHomeCustomBusinessTypes } from '@/lib/data/businesses'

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

vi.mock('@/lib/data/businesses', () => ({
  getApprovedHomeCustomBusinessTypes: vi.fn(),
}))

describe('homepage category navigation', () => {
  it('keeps the four primary activity classifications separate from discovery shortcuts', () => {
    render(<CategoryChipsFallback />)

    const primary = screen.getByRole('navigation', { name: 'تصنيفات الأنشطة' })
    expect(within(primary).getAllByRole('link')).toHaveLength(4)
    expect(within(primary).getByRole('link', { name: 'اكتشف أنشطة: مطاعم' })).toHaveAttribute(
      'href',
      '/explore?type=restaurant',
    )
    expect(within(primary).getByRole('link', { name: 'اكتشف أنشطة: صيدليات' })).toHaveAttribute(
      'href',
      '/explore?type=pharmacy',
    )
    expect(
      within(primary).getByRole('link', { name: 'اكتشف أنشطة: مكاتب التوصيل' }),
    ).toHaveAttribute('href', '/explore?type=delivery_office')
    expect(within(primary).getByRole('link', { name: 'اكتشف أنشطة: أنشطة أخرى' })).toHaveAttribute(
      'href',
      '/explore?type=misc',
    )

    const filters = screen.getByRole('navigation', { name: 'فلاتر الأنشطة' })
    expect(within(filters).getByRole('link', { name: 'مفتوح الآن' })).toHaveAttribute(
      'href',
      '/explore?open=1',
    )
    expect(within(filters).getByRole('link', { name: 'طلبات أونلاين' })).toHaveAttribute(
      'href',
      '/explore?online=1',
    )
    expect(within(filters).getByRole('link', { name: 'قريب مني' })).toHaveAttribute(
      'href',
      '/nearby',
    )

    const discovery = screen.getByRole('navigation', { name: 'أقسام الاكتشاف' })
    expect(within(discovery).getByRole('link', { name: 'العروض' })).toHaveAttribute(
      'href',
      '/offers',
    )
    expect(within(discovery).getByRole('link', { name: 'الترند' })).toHaveAttribute(
      'href',
      '/trends',
    )
    expect(within(discovery).getByRole('link', { name: 'ترشيحات لك' })).toHaveAttribute(
      'href',
      '/suggest',
    )
  })

  it('renders approved custom activity types in a separate subsection', async () => {
    vi.mocked(getApprovedHomeCustomBusinessTypes).mockResolvedValue([
      { key: 'ماركت', label: 'ماركت', value: 'ماركت' },
      { key: 'ميني ماركت', label: 'ميني ماركت', value: 'ميني ماركت' },
    ])

    render(await CategoryChips())

    const customTypes = screen.getByRole('navigation', {
      name: 'الأنواع المعتمدة ضمن أنشطة أخرى',
    })
    expect(within(customTypes).getByRole('link', { name: 'اكتشف أنشطة: ماركت' })).toHaveAttribute(
      'href',
      `/explore?customType=${encodeURIComponent('ماركت')}`,
    )
    expect(within(customTypes).getByRole('link', { name: 'اكتشف أنشطة: ميني ماركت' })).toBeInTheDocument()
    expect(
      within(screen.getByRole('navigation', { name: 'تصنيفات الأنشطة' })).queryByRole('link', {
        name: 'اكتشف أنشطة: ماركت',
      }),
    ).not.toBeInTheDocument()
  })
  it('keeps primary categories available when optional custom-category data fails', async () => {
    vi.mocked(getApprovedHomeCustomBusinessTypes).mockRejectedValueOnce(
      new Error('temporary category read failure'),
    )

    render(await CategoryChips())

    const primary = screen.getByRole('navigation', { name: 'تصنيفات الأنشطة' })
    expect(within(primary).getAllByRole('link')).toHaveLength(4)
    expect(within(primary).getByRole('link', { name: 'اكتشف أنشطة: مطاعم' })).toBeInTheDocument()
    expect(
      screen.queryByRole('navigation', { name: 'الأنواع المعتمدة ضمن أنشطة أخرى' }),
    ).not.toBeInTheDocument()
  })

})
