import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { updateOrderStatus } from './actions'
import OrderRow from './order-row'

vi.mock('@/components/icons', () => ({
  CheckCircleIcon: () => <svg aria-hidden="true" />,
  AlertIcon: () => <svg aria-hidden="true" />,
  PhoneIcon: () => <svg aria-hidden="true" />,
  WhatsAppIcon: () => <svg aria-hidden="true" />,
  ClockIcon: () => <svg aria-hidden="true" />,
  ShieldCheckIcon: () => <svg aria-hidden="true" />,
}))

vi.mock('@/lib/utils/motion', () => ({
  getPreferredScrollBehavior: () => 'auto',
}))

vi.mock('@/components/order-attachments', () => ({
  default: () => null,
}))

vi.mock('./actions', () => ({
  updateOrderStatus: vi.fn(),
}))

const updateAction = vi.mocked(updateOrderStatus)

const order = {
  id: '00000000-0000-4000-8000-000000000001',
  order_code: 'EAH-1001',
  status: 'sent',
  items: 'وجبة محلية',
  notes: null,
  customer_name: 'عميل محلي',
  customer_phone: '01000000000',
  created_at: '2026-12-30T12:00:00.000Z',
  attachments: [],
  buyerAccountLinked: true,
  buyerPhoneVerified: true,
  buyerCompletedOrders: 2,
}

describe('merchant order row actions', () => {
  beforeEach(() => {
    updateAction.mockReset()
  })

  it('announces status updates only after server confirmation', async () => {
    updateAction.mockResolvedValue({ ok: true })
    render(<OrderRow order={order} />)

    fireEvent.click(screen.getByRole('button', { name: 'موافق' }))

    expect(await screen.findByRole('status')).toHaveTextContent('تم — اتأكد')
    expect(updateAction).toHaveBeenCalledWith(order.id, 'accepted')
  })

  it('announces server errors without presenting them as a success', async () => {
    updateAction.mockResolvedValue({ ok: false, error: 'تعذر تنفيذ العملية.' })
    render(<OrderRow order={order} />)

    fireEvent.click(screen.getByRole('button', { name: 'موافق' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('تعذر تنفيذ العملية.')
    expect(screen.queryByText('تم — اتأكد')).not.toBeInTheDocument()
    expect(updateAction).toHaveBeenCalledWith(order.id, 'accepted')
  })
})
