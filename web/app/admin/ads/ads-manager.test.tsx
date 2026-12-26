import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import AdsManager from './ads-manager'
import { pauseAd, rejectAd } from './actions'
import type { AdminAd } from '@/lib/data/ads'

vi.mock('./actions', () => ({
  approveAd: vi.fn(),
  deleteAd: vi.fn(),
  pauseAd: vi.fn(),
  rejectAd: vi.fn(),
  resumeAd: vi.fn(),
}))

const ad: AdminAd = {
  id: 'ad-1',
  slot_id: 'slot-1',
  slot_name: 'بانر الرئيسية',
  slot_code: 'home_banner',
  title: 'عرض افتتاح المتجر',
  image_url: null,
  link_url: null,
  status: 'active',
  starts_at: null,
  ends_at: null,
  impressions: 0,
  clicks: 0,
  rejected_reason: null,
  created_at: '2026-12-10T04:00:00.000Z',
  business_name: 'متجر محلي',
  business_slug: 'local-store',
  business_id: 'business-1',
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.mocked(pauseAd).mockReset()
  vi.mocked(rejectAd).mockReset()
})

describe('AdsManager action reliability and URL safety', () => {
  it('reports unexpected moderation action failures without claiming success', async () => {
    vi.mocked(pauseAd).mockRejectedValueOnce(new Error('network unavailable'))

    render(<AdsManager ads={[ad]} />)
    fireEvent.click(screen.getByRole('button', { name: 'إيقاف الإعلان' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'تعذر الاتصال بالخادم؛ لم يتم تأكيد تنفيذ الإجراء.',
    )
  })

  it('keeps the rejection form open when the reject action throws', async () => {
    vi.mocked(rejectAd).mockRejectedValueOnce(new Error('network unavailable'))

    render(<AdsManager ads={[{ ...ad, status: 'pending' }]} />)
    fireEvent.click(screen.getByRole('button', { name: 'رفض مع توضيح السبب' }))
    fireEvent.change(screen.getByLabelText('سبب الرفض (سيظهر لصاحب النشاط)'), {
      target: { value: 'يرجى تعديل الصورة وإعادة الإرسال.' },
    })

    const textarea = screen.getByLabelText('سبب الرفض (سيظهر لصاحب النشاط)')
    const form = textarea.closest('form')
    if (!form) throw new Error('The rejection form was not rendered.')
    fireEvent.submit(form)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'تعذر الاتصال بالخادم؛ لم يتم تأكيد رفض الإعلان.',
    )
    expect(screen.getByLabelText('سبب الرفض (سيظهر لصاحب النشاط)')).toBeInTheDocument()
  })

  it('does not expose unsafe persisted creative URLs as clickable links', () => {
    render(
      <AdsManager
        ads={[
          {
            ...ad,
            image_url: 'javascript:alert(1)',
            link_url: 'data:text/html,unsafe',
          },
        ]}
      />,
    )

    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.getByText('رابط صورة الإعلان غير صالح؛ تم تعطيل فتحه.')).toBeInTheDocument()
    expect(screen.getByText('رابط الوجهة غير صالح؛ تم تعطيل فتحه.')).toBeInTheDocument()
  })
})
