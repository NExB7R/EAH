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
  it('shows four platform activity types plus the all-activities gateway', () => {
    render(<CategoryChipsFallback />)

    const primary = screen.getByRole('navigation', { name: 'تصنيفات الأنشطة' })
    expect(within(primary).getAllByRole('link')).toHaveLength(5)
    expect(within(primary).getByRole('link', { name: 'مطاعم' })).toHaveAttribute(
      'href',
      '/explore?type=restaurant',
    )
    expect(within(primary).getByRole('link', { name: 'صيدليات' })).toHaveAttribute(
      'href',
      '/explore?type=pharmacy',
    )
    expect(within(primary).getByRole('link', { name: 'مكاتب التوصيل' })).toHaveAttribute(
      'href',
      '/explore?type=delivery_office',
    )
    expect(within(primary).getByRole('link', { name: 'أنشطة أخرى' })).toHaveAttribute(
      'href',
      '/explore?type=misc',
    )
    expect(within(primary).getByRole('link', { name: 'كل الأنشطة' })).toHaveAttribute(
      'href',
      '/explore',
    )
    expect(screen.queryByRole('navigation', { name: 'فلاتر الأنشطة' })).not.toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'أقسام الاكتشاف' })).not.toBeInTheDocument()
    expect(screen.queryByText('اكتشف الأنشطة')).not.toBeInTheDocument()
  })

  it('renders only approved custom activity types in their own subsection', async () => {
    vi.mocked(getApprovedHomeCustomBusinessTypes).mockResolvedValue([
      { key: 'ماركت', label: 'ماركت', value: 'ماركت' },
      { key: 'ميني ماركت', label: 'ميني ماركت', value: 'ميني ماركت' },
    ])

    render(await CategoryChips({}))

    const customTypes = screen.getByRole('navigation', {
      name: 'الأنواع المعتمدة ضمن أنشطة أخرى',
    })
    expect(within(customTypes).getByRole('link', { name: 'ماركت' })).toHaveAttribute(
      'href',
      '/explore?customType=' + encodeURIComponent('ماركت'),
    )
    expect(within(customTypes).getByRole('link', { name: 'ميني ماركت' })).toBeInTheDocument()
    expect(
      within(screen.getByRole('navigation', { name: 'تصنيفات الأنشطة' })).queryByRole('link', {
        name: 'ماركت',
      }),
    ).not.toBeInTheDocument()
  })

  it('keeps all five primary routes available when optional custom-category data fails', async () => {
    vi.mocked(getApprovedHomeCustomBusinessTypes).mockRejectedValueOnce(
      new Error('temporary category read failure'),
    )

    render(await CategoryChips({}))

    const primary = screen.getByRole('navigation', { name: 'تصنيفات الأنشطة' })
    expect(within(primary).getAllByRole('link')).toHaveLength(5)
    expect(within(primary).getByRole('link', { name: 'كل الأنشطة' })).toBeInTheDocument()
    expect(
      screen.queryByRole('navigation', { name: 'الأنواع المعتمدة ضمن أنشطة أخرى' }),
    ).not.toBeInTheDocument()
  })
});
