import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import RequestForm from './request-form'
import { requestAd } from './actions'
import type { SlotOption } from '@/lib/data/ads'
import type { ActiveAdSlotPrice } from '@/lib/data/ad-pricing'

const routerState = vi.hoisted(() => ({
  refresh: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  useRouter: () => routerState,
}))

vi.mock('./actions', () => ({
  requestAd: vi.fn(),
}))

const durationPrices: ActiveAdSlotPrice[] = [
  { slot_id: 'slot-1', duration_days: 14, price_egp: 720 },
  { slot_id: 'slot-1', duration_days: 30, price_egp: 1350 },
]

const slots: SlotOption[] = [
  {
    id: 'slot-1',
    code: 'home_banner',
    name_ar: 'بانر الرئيسية',
    description: 'مساحة رئيسية',
    base_price_egp: 400,
    max_concurrent: 3,
  },
]

afterEach(() => {
  routerState.refresh.mockReset()
  vi.mocked(requestAd).mockReset()
})

function openAndFillForm() {
  fireEvent.click(screen.getByRole('button', { name: /طلب إعلان جديد/ }))
  fireEvent.change(screen.getByLabelText('مكان الظهور *'), { target: { value: 'slot-1' } })
  fireEvent.change(screen.getByLabelText('عنوان الإعلان *'), {
    target: { value: 'عرض افتتاح المتجر' },
  })
  const form = screen.getByLabelText('عنوان الإعلان *').closest('form')
  if (!form) throw new Error('The ad request form was not rendered.')
  fireEvent.submit(form)
}

describe('RequestForm reliability', () => {
  it('keeps the request toggle mounted and synchronizes its expanded state', () => {
    render(<RequestForm slots={slots} durationPrices={durationPrices} businessName="نشاط تجريبي" />)

    const openButton = screen.getByRole('button', { name: 'طلب إعلان جديد' })
    expect(openButton).toHaveAttribute('aria-expanded', 'false')
    expect(openButton).not.toHaveAttribute('aria-controls')

    fireEvent.click(openButton)

    const closeToggle = screen.getByRole('button', { name: 'إغلاق نموذج طلب الإعلان' })
    expect(closeToggle).toHaveAttribute('aria-expanded', 'true')
    expect(closeToggle).toHaveAttribute('aria-controls', 'merchant-ad-request-form')
    expect(document.getElementById('merchant-ad-request-form')).toBeInTheDocument()

    fireEvent.click(closeToggle)

    expect(screen.getByRole('button', { name: 'طلب إعلان جديد' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
    const reopenedToggle = screen.getByRole('button', { name: 'طلب إعلان جديد' })
    expect(reopenedToggle).not.toHaveAttribute('aria-controls')
    expect(document.getElementById('merchant-ad-request-form')).not.toBeInTheDocument()

    fireEvent.click(reopenedToggle)
    expect(screen.getByRole('button', { name: 'إغلاق نموذج طلب الإعلان' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )

    fireEvent.click(screen.getByRole('button', { name: 'إغلاق النموذج' }))
    expect(screen.getByRole('button', { name: 'طلب إعلان جديد' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
    expect(document.getElementById('merchant-ad-request-form')).not.toBeInTheDocument()
  })

  it('shows the published rates for the selected placement before submission', () => {
    render(<RequestForm slots={slots} durationPrices={durationPrices} businessName="نشاط تجريبي" />)

    fireEvent.click(screen.getByRole('button', { name: /طلب إعلان جديد/ }))
    fireEvent.change(screen.getByLabelText('مكان الظهور *'), {
      target: { value: 'slot-1' },
    })

    expect(screen.getByText(`${(400).toLocaleString('ar-EG-u-nu-latn')} ج.م`)).toBeInTheDocument()
    expect(screen.getByText(`${(720).toLocaleString('ar-EG-u-nu-latn')} ج.م`)).toBeInTheDocument()
    expect(screen.getByText(`${(1350).toLocaleString('ar-EG-u-nu-latn')} ج.م`)).toBeInTheDocument()
    expect(screen.getByText(/هذا الطلب لا يحجز المساحة ولا يثبت المبلغ/)).toBeInTheDocument()
  })

  it('keeps the form open and explains an unexpected server action failure', async () => {
    vi.mocked(requestAd).mockRejectedValueOnce(new Error('network unavailable'))

    render(<RequestForm slots={slots} durationPrices={durationPrices} businessName="نشاط تجريبي" />)
    openAndFillForm()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'تعذر الاتصال بالخادم؛ لم يتم تأكيد إرسال الطلب.',
    )
    expect(screen.getByLabelText('عنوان الإعلان *')).toBeInTheDocument()
    expect(routerState.refresh).not.toHaveBeenCalled()
  })

  it('closes the form and refreshes the list only after server confirmation', async () => {
    vi.mocked(requestAd).mockResolvedValueOnce({ ok: true, id: 'ad-1' })

    render(<RequestForm slots={slots} durationPrices={durationPrices} businessName="نشاط تجريبي" />)
    openAndFillForm()

    await waitFor(() => expect(routerState.refresh).toHaveBeenCalledTimes(1))
    expect(await screen.findByRole('status')).toHaveTextContent('تم إرسال طلب الإعلان.')
    expect(screen.queryByLabelText('عنوان الإعلان *')).not.toBeInTheDocument()
  })
})
