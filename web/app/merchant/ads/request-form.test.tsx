import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import RequestForm from './request-form'
import { requestAd } from './actions'
import type { SlotOption } from '@/lib/data/ads'

const routerState = vi.hoisted(() => ({
  refresh: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  useRouter: () => routerState,
}))

vi.mock('./actions', () => ({
  requestAd: vi.fn(),
}))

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
  it('keeps the form open and explains an unexpected server action failure', async () => {
    vi.mocked(requestAd).mockRejectedValueOnce(new Error('network unavailable'))

    render(<RequestForm slots={slots} />)
    openAndFillForm()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'تعذر الاتصال بالخادم؛ لم يتم تأكيد إرسال الطلب.',
    )
    expect(screen.getByLabelText('عنوان الإعلان *')).toBeInTheDocument()
    expect(routerState.refresh).not.toHaveBeenCalled()
  })

  it('closes the form and refreshes the list only after server confirmation', async () => {
    vi.mocked(requestAd).mockResolvedValueOnce({ ok: true, id: 'ad-1' })

    render(<RequestForm slots={slots} />)
    openAndFillForm()

    await waitFor(() => expect(routerState.refresh).toHaveBeenCalledTimes(1))
    expect(await screen.findByRole('status')).toHaveTextContent('تم إرسال طلب الإعلان.')
    expect(screen.queryByLabelText('عنوان الإعلان *')).not.toBeInTheDocument()
  })
})
