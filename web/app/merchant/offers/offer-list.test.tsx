import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import OfferList from './offer-list'
import type { MerchantOffer } from '@/lib/data/merchant'

const mocks = vi.hoisted(() => ({
  toggle: vi.fn(),
  remove: vi.fn(),
}))

vi.mock('@/components/icons', () => ({
  CloseIcon: () => <svg aria-hidden="true" />,
  GiftIcon: () => <svg aria-hidden="true" />,
  SearchIcon: () => <svg aria-hidden="true" />,
}))

vi.mock('./actions', () => ({
  deleteOffer: mocks.remove,
  toggleOfferPublish: mocks.toggle,
}))

function makeOffer(overrides: Partial<MerchantOffer> = {}): MerchantOffer {
  return {
    id: 'offer-1',
    title: 'خصم البيتزا',
    description: 'خصم نهاية الأسبوع',
    price: 120,
    ends_at: '2099-12-31T23:59:00.000Z',
    is_published: true,
    ...overrides,
  } as MerchantOffer
}

describe('merchant offer list', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.toggle.mockResolvedValue({ ok: true })
    mocks.remove.mockResolvedValue({ ok: true })
    vi.stubGlobal(
      'confirm',
      vi.fn(() => true),
    )
  })

  it('exposes the selected filter and an announced result count', () => {
    render(
      <OfferList
        offers={[
          makeOffer(),
          makeOffer({
            id: 'offer-2',
            title: 'عرض القهوة',
            is_published: false,
          }),
        ]}
      />,
    )

    const filterGroup = screen.getByRole('group', { name: 'تصفية العروض' })
    const drafts = within(filterGroup).getByRole('button', { name: /مسودة/ })
    expect(drafts).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(drafts)

    expect(drafts).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('status', { name: 'عدد النتائج' })).toHaveTextContent('١ من ٢ عرض')
  })

  it('sends the inverse published state when toggling a published offer off', async () => {
    render(<OfferList offers={[makeOffer()]} />)

    fireEvent.click(screen.getByRole('button', { name: 'إيقاف نشر العرض خصم البيتزا' }))

    expect(mocks.toggle).toHaveBeenCalledWith('offer-1', false)
    expect(await screen.findByRole('status', { name: 'حالة العملية' })).toHaveTextContent(
      'تم إيقاف نشر العرض',
    )
  })

  it('does not hide an offer permanently when its deletion fails', async () => {
    mocks.remove.mockResolvedValue({ ok: false, error: 'تعذر الحذف' })
    render(<OfferList offers={[makeOffer()]} />)

    fireEvent.click(screen.getByRole('button', { name: 'حذف العرض خصم البيتزا' }))

    expect(await screen.findByRole('alert', { name: 'حالة العملية' })).toHaveTextContent(
      'تعذر الحذف',
    )
    expect(screen.getByRole('heading', { name: 'خصم البيتزا' })).toBeInTheDocument()
  })

  it('provides a one-action recovery for filtered-empty results', () => {
    render(<OfferList offers={[makeOffer()]} />)

    fireEvent.change(screen.getByRole('textbox', { name: 'البحث في العروض' }), {
      target: { value: 'مش موجود' },
    })

    expect(screen.getByText('مفيش عروض مطابقة للبحث أو الفلتر الحالي')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'عرض كل العروض' }))

    expect(screen.getByRole('textbox', { name: 'البحث في العروض' })).toHaveValue('')
    expect(screen.getByRole('heading', { name: 'خصم البيتزا' })).toBeInTheDocument()
  })
})
