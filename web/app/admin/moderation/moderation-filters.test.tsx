import { fireEvent, render, screen } from '@testing-library/react'
import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import ModerationFilters from './moderation-filters'

const { params, router } = vi.hoisted(() => ({
  params: new URLSearchParams('filter=flagged&q=مراجعة'),
  router: { replace: vi.fn() },
}))

vi.mock('next/navigation', () => ({
  useSearchParams: () => params,
  useRouter: () => router,
  usePathname: () => '/admin/moderation',
}))

vi.mock('@/components/icons', () => ({
  SearchIcon: () => <svg aria-hidden="true" />,
  CloseIcon: () => <svg aria-hidden="true" />,
}))

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    ...props
  }: {
    href: string
    children: ReactNode
  } & AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}))

describe('admin moderation filters', () => {
  it('exposes the active review filter and a named search field', () => {
    render(<ModerationFilters />)

    expect(screen.getByRole('navigation', { name: 'تصفية المراجعات' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'مُعلّم' })).toHaveAttribute('aria-current', 'page')
    expect(
      screen.getByRole('textbox', {
        name: 'البحث في التقييمات بالتعليق أو اسم النشاط أو اسم المستخدم',
      }),
    ).toHaveValue('مراجعة')
  })

  it('provides a keyboard-accessible clear action for search and status filters', () => {
    render(<ModerationFilters />)

    fireEvent.click(screen.getByRole('button', { name: 'مسح الكل' }))
    expect(router.replace).toHaveBeenCalledWith('/admin/moderation', { scroll: false })
    expect(screen.getByRole('button', { name: 'مسح البحث' })).not.toBeInTheDocument()
  })
})
