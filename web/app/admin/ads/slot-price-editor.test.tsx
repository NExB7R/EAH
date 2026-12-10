import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import type { SlotOption } from '@/lib/data/ads'
import type { AdminAdSlotPrice } from '@/lib/data/ad-pricing'
import SlotPriceEditor from './slot-price-editor'
import { updateAdSlotBasePrice, updateAdSlotDurationPrice } from './actions'

vi.mock('./actions', () => ({
  updateAdSlotBasePrice: vi.fn(),
  updateAdSlotDurationPrice: vi.fn(),
}))

const slot: SlotOption = {
  id: 'slot-1',
  code: 'home_banner',
  name_ar: 'بانر الرئيسية',
  description: 'مساحة رئيسية',
  base_price_egp: 400,
  max_concurrent: 3,
}

const durationPrices: AdminAdSlotPrice[] = []

function renderEditor(durationPricingAvailable = true) {
  return render(
    <SlotPriceEditor
      slot={slot}
      liveAdsCount={0}
      durationPrices={durationPrices}
      durationPricingAvailable={durationPricingAvailable}
    />,
  )
}

afterEach(() => {
  vi.mocked(updateAdSlotBasePrice).mockReset()
  vi.mocked(updateAdSlotDurationPrice).mockReset()
})

describe('SlotPriceEditor reliability', () => {
  it('reports an unconfirmed weekly price save when the server action rejects', async () => {
    vi.mocked(updateAdSlotBasePrice).mockRejectedValueOnce(new Error('network unavailable'))
    renderEditor()

    const priceInput = screen.getByRole('spinbutton', {
      name: 'السعر الأسبوعي لمساحة بانر الرئيسية',
    })
    fireEvent.change(priceInput, { target: { value: '600' } })
    fireEvent.change(screen.getByLabelText('ملاحظة مراجعة السوق (تُحفظ في سجل التدقيق)'), {
      target: { value: 'تمت مراجعة السعر محليًا.' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'حفظ الأسبوع' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'تعذر الاتصال بالخادم؛ لم يتم تأكيد حفظ السعر.',
    )
    expect(priceInput).toHaveValue(600)
  })

  it('reports an unconfirmed duration price save when the server action rejects', async () => {
    vi.mocked(updateAdSlotDurationPrice).mockRejectedValueOnce(new Error('network unavailable'))
    renderEditor()

    const reviewNote = screen.getByLabelText('ملاحظة مراجعة السوق (تُحفظ في سجل التدقيق)')
    fireEvent.change(reviewNote, { target: { value: 'مراجعة سعر المدة بناءً على السوق.' } })

    const durationInput = screen.getByRole('spinbutton', {
      name: 'سعر الإعلان لمدة 14 يومًا',
    })
    fireEvent.change(durationInput, { target: { value: '720' } })

    const row = durationInput.closest('label')?.parentElement
    if (!row) throw new Error('The duration pricing row was not rendered.')
    fireEvent.click(within(row).getByRole('button', { name: 'حفظ' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'تعذر الاتصال بالخادم؛ لم يتم تأكيد حفظ سعر المدة.',
    )
    expect(durationInput).toHaveValue(720)
  })

  it('labels the capacity figure as advisory rather than a reservation', () => {
    renderEditor()

    expect(screen.getByText('إعلانات بحالة نشطة')).toBeInTheDocument()
    expect(screen.getByRole('note')).toHaveTextContent(
      'لا يحجز مواعيد ولا يتحقق من تداخل الفترات',
    )
    expect(screen.getByRole('note')).toHaveTextContent(
      'حماية ذرية على مستوى قاعدة البيانات',
    )
  })

  it('does not describe every pricing read failure as a missing migration', () => {
    renderEditor(false)

    expect(screen.getByText(/تعذر تحميل إعدادات أسعار المدد الإضافية/)).toBeInTheDocument()
    expect(screen.queryByText(/يلزم تطبيق ترحيل التسعير/)).not.toBeInTheDocument()
  })
})
