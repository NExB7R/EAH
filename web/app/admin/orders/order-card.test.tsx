import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AdminOrderCard from './order-card'

const mocks = vi.hoisted(() => ({
  refresh: vi.fn(),
  cancel: vi.fn(),
  extend: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: mocks.refresh }),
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

vi.mock('@/components/icons', () => ({
  ClockIcon: () => <svg aria-hidden="true" />,
  AlertIcon: () => <svg aria-hidden="true" />,
  CloseIcon: () => <svg aria-hidden="true" />,
  ExternalLinkIcon: () => <svg aria-hidden="true" />,
  PhoneIcon: () => <svg aria-hidden="true" />,
  WhatsAppIcon: () => <svg aria-hidden="true" />,
  CheckCircleIcon: () => <svg aria-hidden="true" />,
}))

vi.mock('@/components/order-attachments', () => ({
  default: () => null,
}))

vi.mock('./actions', () => ({
  adminCancelOrder: mocks.cancel,
  adminExtendEta: mocks.extend,
}))

const order = {
  id: 'order-1',
  order_code: 'EAH-1001',
  status: 'sent',
  items: '٢ سندوتش',
  notes: 'بدون بصل',
  customer_name: 'سارة',
  customer_phone: '01000000000',
  created_at: '2026-12-30T02:00:00.000Z',
  expected_delivery_at: '2026-12-30T03:00:00.000Z',
  payment_method: 'cash',
  attachments: [],
  business_name: 'مخبز النور',
  business_slug: 'makhbaz-alnoor',
  business_id: 'business-1',
}

describe('admin order card', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.cancel.mockResolvedValue({ ok: true })
    mocks.extend.mockResolvedValue({ ok: true })
  })

  it('announces a cancellation error without showing success or refreshing', async () => {
    mocks.cancel.mockResolvedValue({ ok: false, error: 'الطلب مقفول' })

    render(<AdminOrderCard order={order} />)
    fireEvent.click(screen.getByRole('button', { name: 'إلغاء' }))
    fireEvent.change(screen.getByLabelText('سبب إلغاء الطلب'), {
      target: { value: 'طلب مكرر' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'تأكيد الإلغاء' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('الطلب مقفول')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(mocks.refresh).not.toHaveBeenCalled()
    expect(mocks.cancel).toHaveBeenCalledWith('order-1', 'طلب مكرر')
  })

  it('shows cancellation success only after the server confirms it', async () => {
    render(<AdminOrderCard order={order} />)
    fireEvent.click(screen.getByRole('button', { name: 'إلغاء' }))
    fireEvent.change(screen.getByLabelText('سبب إلغاء الطلب'), {
      target: { value: 'نشاط غير متاح' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'تأكيد الإلغاء' }))

    expect(await screen.findByRole('status')).toHaveTextContent('تم الإلغاء')
    await waitFor(() => expect(mocks.refresh).toHaveBeenCalledTimes(1))
  })

  it('exposes the selected extension and confirms the server response', async () => {
    render(<AdminOrderCard order={order} />)
    fireEvent.click(screen.getByRole('button', { name: 'تمديد' }))

    const durationGroup = screen.getByRole('group', { name: 'مدة التمديد' })
    const thirtyMinutes = within(durationGroup).getByRole('button', { name: '+30' })
    fireEvent.click(thirtyMinutes)

    expect(thirtyMinutes).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(screen.getByRole('button', { name: 'تمديد 30 دقيقة' }))

    expect(await screen.findByRole('status')).toHaveTextContent('تم التمديد 30 دقيقة')
    expect(mocks.extend).toHaveBeenCalledWith('order-1', 30)
    await waitFor(() => expect(mocks.refresh).toHaveBeenCalledTimes(1))
  })
})
