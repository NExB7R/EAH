import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import BusinessFilters from './business-filters'

const { params, router } = vi.hoisted(() => ({
  params: new URLSearchParams('status=pending&page=3&q=صيدلية&area=شبين القناطر'),
  router: { replace: vi.fn() },
}))

vi.mock('next/navigation', () => ({
  useSearchParams: () => params,
  useRouter: () => router,
  usePathname: () => '/admin/businesses',
}))

vi.mock('@/components/icons', () => ({
  SearchIcon: () => <svg aria-hidden="true" />,
  CloseIcon: () => <svg aria-hidden="true" />,
  LocationIcon: () => <svg aria-hidden="true" />,
}))

describe('admin business filters', () => {
  it('provides accessible search and area controls', () => {
    render(<BusinessFilters areas={['شبين القناطر', 'طوخ']} />)

    expect(
      screen.getByRole('textbox', {
        name: 'البحث باسم النشاط أو المنطقة أو صاحب النشاط المرتبط أو الرقم',
      }),
    ).toHaveValue('صيدلية')

    expect(screen.getByRole('combobox', { name: 'فلترة بالمنطقة' })).toHaveValue(
      'شبين القناطر',
    )
  })

  it('resets pagination while preserving the status when the area changes', () => {
    render(<BusinessFilters areas={['شبين القناطر', 'طوخ']} />)

    fireEvent.change(screen.getByRole('combobox', { name: 'فلترة بالمنطقة' }), {
      target: { value: 'طوخ' },
    })

    expect(router.replace).toHaveBeenCalledWith(
      '/admin/businesses?status=pending&page=1&q=%D8%B5%D9%8A%D8%AF%D9%84%D9%8A%D8%A9&area=%D8%B7%D9%88%D8%AE',
      { scroll: false },
    )
  })
})
