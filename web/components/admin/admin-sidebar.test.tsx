import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import AdminSidebar from './admin-sidebar'

vi.mock('next/navigation', () => ({ usePathname: () => '/admin/orders' }))

describe('AdminSidebar', () => {
  it('marks the current section', () => {
    render(<AdminSidebar />)

    expect(screen.getByRole('link', { name: 'إدارة الطلبات' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('filters sections by what the admin types', () => {
    render(<AdminSidebar />)
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'المستخدمون' } })

    expect(screen.getByRole('link', { name: 'المستخدمون' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'التصنيفات' })).not.toBeInTheDocument()
  })
})
