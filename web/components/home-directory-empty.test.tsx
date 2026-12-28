import type { AnchorHTMLAttributes } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import HomeDirectoryEmpty, {
  HomeQaPreviewBanner,
  HomeSectionsFallback,
} from './home-directory-empty'

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}))

describe('HomeDirectoryEmpty', () => {
  it('shows the three next steps without inventing public activities', () => {
    render(<HomeDirectoryEmpty status="empty" />)

    expect(screen.getByRole('heading', { name: 'دليلك المحلي بيبدأ من هنا' })).toBeInTheDocument()
    expect(screen.getByText('بنعرض الأنشطة المنشورة والمعتمدة فقط')).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /استكشف الدليل/ }).length).toBeGreaterThan(0)
    expect(screen.getAllByRole('link', { name: /أضف نشاطك/ }).length).toBeGreaterThan(0)
    expect(screen.getByRole('heading', { name: 'تقدر تبدأ من هنا' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /ابحث برقم النشاط/ })).toHaveAttribute('href', '/find')
  })

  it('does not repeat placeholder cards for sections that have no content yet', () => {
    render(<HomeDirectoryEmpty status="empty" />)

    expect(screen.queryByText('بانتظار محتوى منشور ومعتمد')).not.toBeInTheDocument()
    expect(screen.getAllByRole('link')).toHaveLength(3)
  })

  it('distinguishes a temporary data failure from a genuinely empty catalogue', () => {
    render(<HomeDirectoryEmpty status="unavailable" />)

    expect(
      screen.getByRole('heading', { name: 'الدليل مش ظاهر بالكامل دلوقتي' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/حصل تعذّر مؤقت أثناء تحميل الأنشطة/)).toBeInTheDocument()
  })
})

describe('HomeQaPreviewBanner', () => {
  it('gives visitors a public discovery link without exposing admin-only creation routes', () => {
    render(<HomeQaPreviewBanner businessCount={12} offerCount={4} />)

    expect(screen.getByText('12 نشاط · 4 عرض')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'استكشف الأنشطة الحقيقية' })).toHaveAttribute(
      'href',
      '/explore',
    )
    expect(screen.queryByRole('link', { name: 'أضف أول نشاط حقيقي' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'العودة للعرض العام' })).toHaveAttribute('href', '/')
  })

  it('shows the activity creation link only to an explicitly authorized admin view', () => {
    render(<HomeQaPreviewBanner businessCount={12} offerCount={4} canManageBusinesses />)

    expect(screen.getByRole('link', { name: 'أضف أول نشاط حقيقي' })).toHaveAttribute(
      'href',
      '/admin/businesses/new',
    )
    expect(screen.queryByRole('link', { name: 'استكشف الأنشطة الحقيقية' })).not.toBeInTheDocument()
  })
})

describe('HomeSectionsFallback', () => {
  it('announces that home content is loading and exposes a busy region', () => {
    render(<HomeSectionsFallback />)

    const loadingRegion = screen.getByRole('region', { name: 'جاري تحميل محتوى الصفحة' })
    expect(loadingRegion).toHaveAttribute('aria-busy', 'true')
    expect(loadingRegion).toBeInTheDocument()
  })
})
