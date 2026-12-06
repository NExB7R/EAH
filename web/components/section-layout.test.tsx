import type { AnchorHTMLAttributes } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import SectionLayout from './section-layout'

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

vi.mock('./secondary-hero', () => ({
  default: () => <div data-testid="section-hero" />,
}))

vi.mock('./load-more', () => ({
  default: () => <div data-testid="business-list" />,
}))

function TestIcon({ size = 20 }: { size?: number }) {
  return <svg width={size} height={size} aria-hidden="true" />
}

describe('SectionLayout empty and error states', () => {
  const baseProps = {
    activeKey: 'new',
    title: 'بدايات',
    Icon: TestIcon,
    tone: 'gold' as const,
    businesses: [],
  }

  it('shows a clear unavailable state and help destination when the data read failed', () => {
    render(<SectionLayout {...baseProps} unavailable />)

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'تعذّر تحميل القسم' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'مركز المساعدة' })).toHaveAttribute('href', '/help')
    expect(screen.queryByTestId('business-list')).not.toBeInTheDocument()
  })

  it('shows section-specific copy for a genuinely empty result', () => {
    render(
      <SectionLayout
        {...baseProps}
        emptyTitle="لسه مفيش بدايات منشورة"
        emptyDescription="المشاريع الجديدة والمعتمدة هتظهر هنا بمجرد نشرها."
      />,
    )

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'لسه مفيش بدايات منشورة' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('المشاريع الجديدة والمعتمدة هتظهر هنا بمجرد نشرها.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'اكتشف كل حاجة' })).toHaveAttribute(
      'href',
      '/explore',
    )
  })
})
