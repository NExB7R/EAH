import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import AdminOrdersList from './orders-list'

vi.mock('@/components/icons', () => ({
  SearchIcon: () => <svg aria-hidden="true" />,
  CloseIcon: () => <svg aria-hidden="true" />,
  FileTextIcon: () => <svg aria-hidden="true" />,
}))

vi.mock('./order-card', () => ({
  default: ({ order }: { order: { order_code: string } }) => (
    <article data-testid="order-card">{order.order_code}</article>
  ),
}))

type Order = {
  id: string
  order_code: string
  status: string
  items: string | null
  notes: string | null
  customer_name: string | null
  customer_phone: string | null
  created_at: string
  expected_delivery_at: string | null
  payment_method: string | null
  attachments: never[]
  business_name: string
  business_slug: string
  business_id: string
}

function makeOrder(overrides: Partial<Order> = {}): Order {
  return {
    id: 'order-1',
    order_code: 'EAH-1001',
    status: 'sent',
    items: null,
    notes: null,
    customer_name: 'سارة',
    customer_phone: '01000000000',
    created_at: '2026-12-30T02:00:00.000Z',
    expected_delivery_at: null,
    payment_method: 'cash',
    attachments: [],
    business_name: 'مخبز النور',
    business_slug: 'makhbaz-alnoor',
    business_id: 'business-1',
    ...overrides,
  }
}

describe('admin orders list', () => {
  it('exposes the active filter and announces the filtered result count', () => {
    const orders = [
      makeOrder(),
      makeOrder({
        id: 'order-2',
        order_code: 'EAH-1002',
        status: 'delivered',
        customer_name: 'محمود',
        business_name: 'صيدلية الشفاء',
      }),
    ]

    render(<AdminOrdersList orders={orders} />)

    const filterGroup = screen.getByRole('group', { name: 'تصفية الطلبات حسب الحالة' })
    const pendingFilter = within(filterGroup).getByRole('button', { name: /معلقة/ })
    expect(pendingFilter).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(pendingFilter)

    expect(pendingFilter).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('status')).toHaveTextContent('١ نتيجة')
    expect(screen.getAllByTestId('order-card')).toHaveLength(1)
  })

  it('offers a clear recovery path when search and filters return no matches', () => {
    const orders = [
      makeOrder(),
      makeOrder({
        id: 'order-2',
        order_code: 'EAH-1002',
        status: 'delivered',
        customer_name: 'محمود',
        business_name: 'صيدلية الشفاء',
      }),
    ]

    render(<AdminOrdersList orders={orders} />)

    const filterGroup = screen.getByRole('group', { name: 'تصفية الطلبات حسب الحالة' })
    fireEvent.click(within(filterGroup).getByRole('button', { name: /ملغية/ }))
    fireEvent.change(screen.getByRole('searchbox', { name: 'البحث في الطلبات' }), {
      target: { value: 'غير موجود' },
    })

    expect(screen.getByText('لا توجد طلبات مطابقة')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'عرض كل الطلبات' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'عرض كل الطلبات' }))

    expect(screen.getByRole('searchbox', { name: 'البحث في الطلبات' })).toHaveValue('')
    expect(within(filterGroup).getByRole('button', { name: /الكل/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getAllByTestId('order-card')).toHaveLength(2)
  })

  it('keeps the empty-inventory state separate from a filtered-empty state', () => {
    render(<AdminOrdersList orders={[]} />)

    expect(screen.getByRole('status')).toHaveTextContent('مفيش طلبات لسه')
    expect(screen.queryByRole('button', { name: 'عرض كل الطلبات' })).not.toBeInTheDocument()
  })
})
