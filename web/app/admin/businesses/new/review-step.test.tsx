import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { OwnerOption, WizardData } from './new-business-wizard'
import ReviewStep from './review-step'

vi.mock('@/lib/data/contact-availability-utils', () => ({
  hasUsableWhatsAppDestination: () => false,
}))

const owners: OwnerOption[] = [
  {
    id: 'owner-1',
    display_name: 'حساب صاحب نشاط تجريبي',
    phone: '01012345678',
    role: 'merchant',
  },
]

const data: WizardData = {
  business_type: 'restaurant',
  name: 'نشاط تجريبي',
  hook: '',
  description: '',
  city: 'شبين القناطر',
  area: '',
  address_text: '',
  contacts: [{ tempId: 'contact-1', kind: 'phone', value: '01012345678', is_primary: true }],
  is_open: true,
  accepts_online_orders: false,
  owner_user_id: 'owner-1',
  custom_business_type: '',
}

describe('admin activity review while owner linking is paused', () => {
  it('does not present a saved draft owner as linked when runtime linking is unavailable', () => {
    render(
      <ReviewStep
        data={data}
        owners={owners}
        ownerLinkAvailable={false}
        goTo={vi.fn()}
      />,
    )

    expect(screen.getByText('ربط حساب صاحب النشاط متوقف مؤقتًا')).toBeInTheDocument()
    expect(screen.queryByText('حساب صاحب نشاط تجريبي')).not.toBeInTheDocument()
    expect(screen.getByText(/بدون مالك مرتبط/)).toBeInTheDocument()
  })

  it('explains an owner-candidate lookup error without implying the runtime is paused', () => {
    render(
      <ReviewStep
        data={data}
        owners={[]}
        ownerLoadError="تعذر تحميل الحسابات"
        ownerLinkAvailable
        goTo={vi.fn()}
      />,
    )

    expect(screen.getByText('تعذر تحميل حسابات الربط')).toBeInTheDocument()
    expect(screen.getByText(/تعذر التحقق من حسابات الربط/)).toBeInTheDocument()
  })

  it('shows the selected existing owner when the runtime is available', () => {
    render(
      <ReviewStep
        data={data}
        owners={owners}
        ownerLinkAvailable
        goTo={vi.fn()}
      />,
    )

    expect(screen.getByText('حساب صاحب نشاط تجريبي')).toBeInTheDocument()
  })
})
