import { fireEvent, render, screen } from '@testing-library/react'
import type { PendingBusiness } from '@/lib/data/admin'
import { describe, expect, it, vi } from 'vitest'
import BusinessList from './business-list'

const { refresh } = vi.hoisted(() => ({ refresh: vi.fn() }))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh }),
}))

vi.mock('@/components/icons', () => ({
  CheckCircleIcon: () => <svg aria-hidden="true" />,
  CloseIcon: () => <svg aria-hidden="true" />,
  AlertIcon: () => <svg aria-hidden="true" />,
}))

vi.mock('./bulk-actions', () => ({
  bulkApproveBusinesses: vi.fn(),
  bulkRejectBusinesses: vi.fn(),
  bulkArchiveBusinesses: vi.fn(),
}))

vi.mock('./business-row', () => ({
  default: ({
    business,
    selected,
    onToggleSelect,
  }: {
    business: { id: string; name: string }
    selected: boolean
    onToggleSelect: () => void
  }) => (
    <label>
      <input
        type="checkbox"
        checked={selected}
        onChange={onToggleSelect}
        aria-label={`تحديد ${business.name}`}
      />
      {business.name}
    </label>
  ),
}))

const businesses = [
  { id: 'business-1', name: 'نشاط أول' },
  { id: 'business-2', name: 'نشاط ثانٍ' },
] as unknown as PendingBusiness[]

describe('admin business bulk selection', () => {
  it('announces selected businesses and exposes the bulk action region', () => {
    render(<BusinessList businesses={businesses} status="pending" />)

    fireEvent.click(screen.getByRole('checkbox', { name: 'تحديد نشاط أول' }))

    expect(screen.getByRole('region', { name: 'إجراءات الأنشطة المحددة' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(
      `${new Intl.NumberFormat('ar-EG').format(1)} نشاط محدد`,
    )
    expect(screen.getByRole('button', { name: 'تحديد كل الأنشطة' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )

    fireEvent.click(screen.getByRole('button', { name: 'تحديد كل الأنشطة' }))
    expect(screen.getByRole('status')).toHaveTextContent(
      `${new Intl.NumberFormat('ar-EG').format(2)} نشاط محدد`,
    )
    expect(screen.getByRole('button', { name: 'إلغاء تحديد كل الأنشطة' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})
