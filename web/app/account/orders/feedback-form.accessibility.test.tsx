import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { submitOrderFeedback } from './actions'
import FeedbackForm from './feedback-form'

const { refresh } = vi.hoisted(() => ({ refresh: vi.fn() }))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh }),
}))

vi.mock('@/components/icons', () => ({
  StarIcon: () => <svg aria-hidden="true" />,
  AlertIcon: () => <svg aria-hidden="true" />,
  CheckCircleIcon: () => <svg aria-hidden="true" />,
  CloseIcon: () => <svg aria-hidden="true" />,
}))

vi.mock('./actions', () => ({
  submitOrderFeedback: vi.fn(),
}))

const submitAction = vi.mocked(submitOrderFeedback)

describe('FeedbackForm dialog accessibility', () => {
  beforeEach(() => {
    submitAction.mockReset()
    refresh.mockReset()
  })

  it('opens as a named dialog, closes with Escape and restores trigger focus', async () => {
    render(
      <FeedbackForm
        orderId="00000000-0000-4000-8000-000000000001"
        businessName="نشاط محلي"
      />,
    )

    const trigger = screen.getByRole('button', { name: 'قيّم الطلب' })
    fireEvent.click(trigger)

    expect(screen.getByRole('dialog', { name: 'قيّم طلبك من نشاط محلي' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'إغلاق' })).toHaveFocus()

    fireEvent.keyDown(document, { key: 'Escape' })

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(trigger).toHaveFocus()
  })

  it('contains keyboard focus and announces submission errors', async () => {
    submitAction.mockResolvedValue({ ok: false, error: 'تعذر حفظ التقييم' })
    render(
      <FeedbackForm
        orderId="00000000-0000-4000-8000-000000000001"
        businessName="نشاط محلي"
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'قيّم الطلب' }))
    const dialog = screen.getByRole('dialog', { name: 'قيّم طلبك من نشاط محلي' })
    const close = screen.getByRole('button', { name: 'إغلاق' })
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true })
    expect(screen.getByRole('button', { name: 'إلغاء' })).toHaveFocus()
    fireEvent.keyDown(document, { key: 'Tab' })
    expect(close).toHaveFocus()

    fireEvent.click(screen.getByRole('button', { name: '5 من 5' }))
    fireEvent.click(screen.getByRole('button', { name: 'إرسال التقييم' }))

    const error = await screen.findByRole('alert')
    expect(error).toHaveTextContent('تعذر حفظ التقييم')
    expect(dialog).toHaveAttribute('aria-busy', 'false')
    expect(screen.getByRole('textbox', { name: 'ملاحظات إضافية (اختياري)' })).toHaveAttribute(
      'aria-invalid',
      'true',
    )
    expect(screen.getByRole('textbox', { name: 'ملاحظات إضافية (اختياري)' })).toHaveAttribute(
      'aria-describedby',
      'feedback-form-error',
    )
  })
})
