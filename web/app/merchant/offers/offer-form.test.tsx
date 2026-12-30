import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import OfferForm from './offer-form'

const create = vi.hoisted(() => vi.fn())

vi.mock('@/components/icons', () => ({
  PlusIcon: () => <svg aria-hidden="true" />,
  CloseIcon: () => <svg aria-hidden="true" />,
  GiftIcon: () => <svg aria-hidden="true" />,
}))

vi.mock('./actions', () => ({
  createOffer: create,
}))

describe('merchant offer form', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    create.mockResolvedValue({ ok: true })
  })

  it('keeps the form labels associated with their controls', () => {
    render(<OfferForm />)

    const trigger = screen.getByRole('button', { name: 'عرض جديد' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(trigger)

    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByLabelText('عنوان العرض')).toBeRequired()
    expect(screen.getByLabelText('وصف العرض (اختياري)')).toBeInTheDocument()
    expect(screen.getByLabelText('السعر بالجنيه (اختياري)')).toBeInTheDocument()
  })

  it('announces server validation errors without resetting the form', async () => {
    create.mockResolvedValue({ ok: false, error: 'تاريخ الانتهاء لازم يكون بعد البداية' })
    render(<OfferForm />)
    fireEvent.click(screen.getByRole('button', { name: 'عرض جديد' }))

    const title = screen.getByLabelText('عنوان العرض')
    fireEvent.change(title, { target: { value: 'عرض نهاية الأسبوع' } })
    fireEvent.click(screen.getByRole('button', { name: 'حفظ العرض' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'تاريخ الانتهاء لازم يكون بعد البداية',
    )
    expect(title).toHaveValue('عرض نهاية الأسبوع')
  })

  it('shows success only after the create action confirms it', async () => {
    render(<OfferForm />)
    fireEvent.click(screen.getByRole('button', { name: 'عرض جديد' }))
    fireEvent.change(screen.getByLabelText('عنوان العرض'), {
      target: { value: 'عرض نهاية الأسبوع' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'حفظ العرض' }))

    expect(await screen.findByRole('status')).toHaveTextContent('تم إنشاء العرض بنجاح')
    expect(create).toHaveBeenCalledTimes(1)
  })
})
