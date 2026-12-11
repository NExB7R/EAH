import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import QaBusinessInteractions from './qa-business-interactions'

vi.mock('./wm-image', () => ({
  default: ({ alt }: { alt: string }) => <img alt={alt} />,
}))

describe('QA business interaction sandbox', () => {
  it('shows fake numbers without phone or WhatsApp destinations', () => {
    const { container } = render(
      <QaBusinessInteractions businessName="نشاط اختبار" businessType="restaurant" gallery={[]} coverImageUrl={null} logoImageUrl={null} />,
    )

    expect(screen.getByText('0100 XXX XXXX')).toBeInTheDocument()
    expect(screen.getByText('0101 XXX XXXX')).toBeInTheDocument()
    expect(container.querySelector('a[href^="tel:"]')).toBeNull()
    expect(container.querySelector('a[href*="wa.me"]')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'محاكاة اتصال' }))
    expect(screen.getByRole('status')).toHaveTextContent('لم يتم فتح تطبيق الهاتف')
    fireEvent.click(screen.getByRole('button', { name: 'محاكاة واتساب' }))
    expect(screen.getByRole('status')).toHaveTextContent('لم يتم فتح واتساب')
  })

  it('uses images appropriate to the selected activity type', () => {
    render(
      <QaBusinessInteractions businessName="صيدلية اختبار" businessType="pharmacy" gallery={[]} coverImageUrl={null} logoImageUrl={null} />,
    )

    expect(screen.getByRole('button', { name: 'عرض صورة توضيحية' })).toBeInTheDocument()
    expect(screen.getByAltText('صورة توضيحية لصيدلية اختبارية')).toBeInTheDocument()
  })

  it('keeps submitted reviews and comments inside local preview state', () => {
    render(
      <QaBusinessInteractions businessName="نشاط اختبار" businessType="restaurant" gallery={[]} coverImageUrl={null} logoImageUrl={null} />,
    )

    fireEvent.change(screen.getByLabelText('اكتب تقييمًا تجريبيًا'), {
      target: { value: 'الخدمة ممتازة والتعامل كان محترمًا وسريعًا.' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'إرسال تقييم تجريبي' }))
    expect(screen.getByRole('status')).toHaveTextContent('تمت إضافة تقييم تجريبي')
    expect(screen.getByText('الخدمة ممتازة والتعامل كان محترمًا وسريعًا.')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('اكتب تعليقًا تجريبيًا'), {
      target: { value: 'هل يوجد توصيل للقرى القريبة؟' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'نشر تعليق تجريبي' }))
    expect(screen.getByRole('status')).toHaveTextContent('تمت إضافة تعليق تجريبي')
    expect(screen.getByText('هل يوجد توصيل للقرى القريبة؟')).toBeInTheDocument()
  })

  it('simulates order and engagement buttons without creating a database request', () => {
    render(
      <QaBusinessInteractions businessName="نشاط اختبار" businessType="delivery_office" gallery={[]} coverImageUrl={null} logoImageUrl={null} />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'تجربة الطلب' }))
    expect(screen.getByLabelText('الكمية التجريبية')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'تأكيد الطلب التجريبي' }))
    expect(screen.getByRole('status')).toHaveTextContent('لم يتم إنشاء طلب')

    fireEvent.click(screen.getByRole('button', { name: 'حفظ النشاط' }))
    expect(screen.getByRole('button', { name: 'تم الحفظ' })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(screen.getByRole('button', { name: 'متابعة النشاط' }))
    expect(screen.getByRole('button', { name: 'تتابعه' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('supports photo preview, comment likes and replies, and safe share simulation', () => {
    render(
      <QaBusinessInteractions
        businessName="نشاط اختبار"
        businessType="misc"
        gallery={[]}
        coverImageUrl={null}
        logoImageUrl={null}
      />,
    )

    const photoTrigger = screen.getByRole('button', { name: 'عرض صورة توضيحية' })
    photoTrigger.focus()
    fireEvent.click(photoTrigger)
    const dialog = screen.getByRole('dialog', { name: 'عرض صورة تجريبية' })
    const closeButton = screen.getByRole('button', { name: 'إغلاق الصورة' })
    expect(dialog).toBeInTheDocument()
    expect(closeButton).toHaveFocus()

    fireEvent.click(within(dialog).getByRole('img', { name: 'صورة توضيحية لنشاط اختباري' }))
    expect(dialog).toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'Tab' })
    expect(closeButton).toHaveFocus()

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByRole('dialog', { name: 'عرض صورة تجريبية' })).not.toBeInTheDocument()
    expect(photoTrigger).toHaveFocus()

    fireEvent.click(screen.getByRole('button', { name: '3 إعجاب' }))
    expect(screen.getByRole('button', { name: '4 إعجاب' })).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(screen.getAllByRole('button', { name: 'رد' })[0]!)
    fireEvent.change(screen.getByLabelText('اكتب ردًا تجريبيًا'), {
      target: { value: 'تم تسجيل الرد للاختبار فقط.' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'إرسال الرد التجريبي' }))
    expect(screen.getByText('تم تسجيل الرد للاختبار فقط.')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'مشاركة' }))
    expect(screen.getByRole('status')).toHaveTextContent('لم يتم فتح تطبيق خارجي')
  })

})
