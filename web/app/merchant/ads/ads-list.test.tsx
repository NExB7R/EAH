import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import AdsList from './ads-list'
import { cancelMyAd } from './actions'
import type { AdRow } from './types'

vi.mock('./actions', () => ({
  cancelMyAd: vi.fn(),
}))

const ad: AdRow = {
  id: 'ad-1',
  slot_id: 'slot-1',
  slot_name: 'بانر الرئيسية',
  slot_code: 'home_banner',
  title: 'عرض افتتاح المتجر',
  image_url: null,
  link_url: null,
  status: 'pending',
  starts_at: null,
  ends_at: null,
  impressions: 0,
  clicks: 0,
  rejected_reason: null,
  created_at: '2026-12-10T04:00:00.000Z',
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.mocked(cancelMyAd).mockReset()
})

describe('AdsList cancellation reliability and URL safety', () => {
  it('restores an optimistically hidden ad and shows an error when the action throws', async () => {
    vi.stubGlobal('confirm', vi.fn(() => true))
    vi.mocked(cancelMyAd).mockRejectedValueOnce(new Error('network unavailable'))

    render(<AdsList ads={[ad]} />)

    fireEvent.click(screen.getByRole('button', { name: /حذف الطلب/ }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'تعذر الاتصال بالخادم؛ لم يتم تأكيد حذف الطلب.',
    )
    expect(screen.getByRole('heading', { name: 'عرض افتتاح المتجر' })).toBeInTheDocument()
    expect(cancelMyAd).toHaveBeenCalledWith('ad-1')
  })

  it('keeps unsafe persisted creative URLs non-interactive', () => {
    render(
      <AdsList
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
