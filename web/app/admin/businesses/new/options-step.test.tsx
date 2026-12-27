import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { OwnerOption, WizardData } from './new-business-wizard'
import OptionsStep from './options-step'

const { refreshMock } = vi.hoisted(() => ({
  refreshMock: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: refreshMock }),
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
  owner_user_id: '',
  custom_business_type: '',
}

describe('admin activity owner selection', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('does not expose account names or phone numbers while owner linking is paused', () => {
    render(
      <OptionsStep
        data={{ ...data, owner_user_id: 'owner-1' }}
        owners={owners}
        ownerLinkAvailable={false}
        update={vi.fn()}
      />,
    )

    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('ربط حساب صاحب النشاط متوقف مؤقتًا')
    expect(screen.getByRole('status')).toHaveTextContent('بدون مالك مرتبط')
    expect(screen.queryByText('حساب صاحب نشاط تجريبي')).not.toBeInTheDocument()
    expect(screen.queryByText('01012345678')).not.toBeInTheDocument()
  })

  it('offers eligible existing accounts only when the runtime allows owner linking', () => {
    const update = vi.fn()
    render(
      <OptionsStep
        data={data}
        owners={owners}
        ownerLinkAvailable
        update={update}
      />,
    )

    const picker = screen.getByRole('combobox', { name: /حساب صاحب النشاط/ })
    expect(picker).toBeEnabled()
    expect(screen.getByRole('option', { name: /حساب صاحب نشاط تجريبي/ })).toBeInTheDocument()

    fireEvent.change(picker, { target: { value: 'owner-1' } })
    expect(update).toHaveBeenCalledWith({ owner_user_id: 'owner-1' })
  })

  it('does not keep a stale draft owner that is missing from the current candidates', () => {
    render(
      <OptionsStep
        data={{ ...data, owner_user_id: 'owner-no-longer-eligible' }}
        owners={owners}
        ownerLinkAvailable
        update={vi.fn()}
      />,
    )

    expect(screen.getByRole('combobox')).toHaveValue('')
  })

  it('keeps owner assignment unavailable when candidate loading fails and supports retry', () => {
    render(
      <OptionsStep
        data={data}
        owners={[]}
        ownerLoadError="تعذر تحميل الحسابات"
        ownerLinkAvailable={false}
        update={vi.fn()}
      />,
    )

    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('تعذر تحميل قائمة حسابات الربط')
    fireEvent.click(screen.getByRole('button', { name: 'إعادة تحميل الحسابات' }))
    expect(refreshMock).toHaveBeenCalledOnce()
  })
})
