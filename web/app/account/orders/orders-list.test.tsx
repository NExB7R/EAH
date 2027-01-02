import type { AnchorHTMLAttributes } from 'react'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import OrdersList from './orders-list'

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

vi.mock('@/components/icons', () => ({
  MapPinIcon: () => <svg aria-hidden="true" />,
  ClockIcon: () => <svg aria-hidden="true" />,
  SearchIcon: () => <svg aria-hidden="true" />,
  CloseIcon: () => <svg aria-hidden="true" />,
  StoreIcon: () => <svg aria-hidden="true" />,
}))

vi.mock('@/components/order-attachments', () => ({
  default: () => null,
}))

vi.mock('./feedback-form', () => ({
  default: () => null,
}))

const makeOrder = (code: string, status: string) => ({
  id: `order-${code}`,
  order_code: code,
  status,
  created_at: '2026-12-01T12:00:00.000Z',
  business: { name: 'نشاط محلي', slug: 'local-business', area: 'شبين القناطر' },
  delivered_at: status === 'delivered' ? '2026-12-01T13:00:00.000Z' : null,
  feedback_rating: status === 'delivered' ? 5 : null,
  feedback_issue_type: null,
  feedback_due_at: null,
  expected_delivery_at: null,
  attachments: [],
})

describe('customer orders journey', () => {
  it('exposes selected order filters and the current progress step', () => {
    render(
      <OrdersList
        orders={[
          makeOrder('EAH-101', 'accepted'),
          makeOrder('EAH-102', 'delivered'),
          makeOrder('EAH-103', 'cancelled'),
        ]}
      />,
    )

    const filters = screen.getByRole('group', { name: 'تصفية الطلبات' })
    expect(filters).toBeInTheDocument()

    const activeFilter = screen.getByRole('button', { name: /النشطة/ })
    expect(activeFilter).toHaveAttribute('aria-pressed', 'false')

    const timelines = screen.getAllByRole('list', { name: 'مراحل الطلب' })
    expect(timelines.length).toBeGreaterThan(0)

    const currentStep = timelines
      .map((timeline) =>
        within(timeline).queryByRole('listitem', { name: 'وافق — المرحلة الحالية' }),
      )
      .find((step) => step !== null)

    expect(currentStep).toHaveAttribute('aria-current', 'step')
  })

  it('filters completed orders and restores the full list after an empty search', () => {
    render(
      <OrdersList
        orders={[
          makeOrder('EAH-201', 'accepted'),
          makeOrder('EAH-202', 'delivered'),
          makeOrder('EAH-203', 'cancelled'),
        ]}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /المكتملة/ }))
    expect(screen.getByText('#EAH-202')).toBeInTheDocument()
    expect(screen.queryByText('#EAH-201')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /الكل/ }))
    const search = screen.getByRole('textbox', {
      name: 'البحث برقم الطلب أو اسم النشاط',
    })
    fireEvent.change(search, { target: { value: 'no-match' } })

    fireEvent.click(screen.getByRole('button', { name: 'عرض كل الطلبات' }))
    expect(screen.getByText('#EAH-201')).toBeInTheDocument()
    expect(screen.getByText('#EAH-202')).toBeInTheDocument()
    expect(screen.getByText('#EAH-203')).toBeInTheDocument()
  })
})
