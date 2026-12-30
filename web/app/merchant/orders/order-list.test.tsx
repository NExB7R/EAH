import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import OrderList from './order-list'

const { refresh } = vi.hoisted(() => ({ refresh: vi.fn() }))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh }),
  useSearchParams: () => new URLSearchParams(),
}))

vi.mock('@/components/icons', () => ({
  FileTextIcon: () => <svg aria-hidden="true" />,
  SearchIcon: () => <svg aria-hidden="true" />,
  CloseIcon: () => <svg aria-hidden="true" />,
}))

vi.mock('./order-row', () => ({
  default: ({
    order,
  }: {
    order: { order_code: string; status: string }
  }) => <article aria-label={`طلب رقم ${order.order_code}`}>{order.status}</article>,
}))

function makeOrder(orderCode: string, status: string) {
  return {
    id: `order-${orderCode}`,
    order_code: orderCode,
    status,
    items: null,
    notes: null,
    customer_name: 'عميل محلي',
    customer_phone: '01000000000',
    created_at: '2026-12-29T12:00:00.000Z',
    attachments: [],
    buyerAccountLinked: true,
    buyerPhoneVerified: true,
    buyerCompletedOrders: 2,
  }
}

describe('merchant order list', () => {
  it('exposes status/date filters and selected states', () => {
    render(
      <OrderList
        isEnabled
        orders={[
          makeOrder('101', 'sent'),
          makeOrder('102', 'accepted'),
          makeOrder('103', 'delivered'),
        ]}
      />,
    )

    const statusFilters = screen.getByRole('group', { name: 'تصفية الطلبات حسب الحالة' })
    const dateFilters = screen.getByRole('group', { name: 'تصفية الطلبات حسب التاريخ' })
    expect(statusFilters).toBeInTheDocument()
    expect(dateFilters).toBeInTheDocument()

    expect(screen.getByRole('button', { name: /النشطة/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: /كل الوقت/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('status')).toHaveTextContent(
      `${new Intl.NumberFormat('ar-EG').format(2)} من ${new Intl.NumberFormat('ar-EG').format(3)} طلب`,
    )
    expect(screen.getByRole('article', { name: 'طلب رقم 101' })).toBeInTheDocument()
    expect(screen.getByRole('article', { name: 'طلب رقم 102' })).toBeInTheDocument()
    expect(screen.queryByRole('article', { name: 'طلب رقم 103' })).not.toBeInTheDocument()
  })

  it('restores all orders after the selected search and filters return no match', () => {
    render(
      <OrderList
        isEnabled
        orders={[
          makeOrder('201', 'sent'),
          makeOrder('202', 'accepted'),
          makeOrder('203', 'delivered'),
        ]}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /جديد/ }))
    const search = screen.getByRole('textbox', {
      name: 'البحث برقم الطلب أو اسم صاحب الطلب أو الهاتف',
    })
    fireEvent.change(search, { target: { value: 'does-not-exist' } })

    expect(screen.getByText('مفيش طلبات مطابقة للتصفية الحالية')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'عرض كل الطلبات' }))

    expect(screen.getByRole('article', { name: 'طلب رقم 201' })).toBeInTheDocument()
    expect(screen.getByRole('article', { name: 'طلب رقم 202' })).toBeInTheDocument()
    expect(screen.getByRole('article', { name: 'طلب رقم 203' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(
      `${new Intl.NumberFormat('ar-EG').format(3)} من ${new Intl.NumberFormat('ar-EG').format(3)} طلب`,
    )
  })
})
