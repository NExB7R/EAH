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
  it('shows enabled homepage destinations without inventing public activities', () => {
    render(<HomeDirectoryEmpty status="empty" />)

    expect(screen.getByRole('heading', { name: 'دليلك المحلي بيبدأ من هنا' })).toBeInTheDocument()
    expect(screen.getByText('بنعرض الأنشطة المنشورة والمعتمدة فقط')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'المساحات جاهزة للأنشطة المعتمدة' })).toBeInTheDocument()

    expect(screen.getByRole('link', { name: 'قريب منك' })).toHaveAttribute('href', '/nearby')
    expect(screen.getByRole('link', { name: 'EAH المميز' })).toHaveAttribute('href', '/featured')
    expect(screen.getByRole('link', { name: 'EAH الترند' })).toHaveAttribute('href', '/trends')
    expect(screen.getByRole('link', { name: 'العروض' })).toHaveAttribute('href', '/offers')
    expect(screen.getByRole('link', { name: 'الجديد' })).toHaveAttribute('href', '/new')
    expect(screen.getAllByRole('link', { name: /استكشف الدليل/ }).length).toBeGreaterThan(0)
    expect(screen.getAllByRole('link', { name: /أضف نشاطك/ }).length).toBeGreaterThan(0)
    expect(screen.getByRole('heading', { name: 'تقدر تبدأ من هنا' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /ابحث برقم النشاط/ })).toHaveAttribute('href', '/find')
    expect(screen.getAllByText('بانتظار محتوى منشور ومعتمد')).toHaveLength(5)
  })

  it('respects disabled section settings rather than forcing admin-disabled sections on', () => {
    render(
      <HomeDirectoryEmpty
        status="empty"
        enabledSections={{ nearby: false, featured: false, trending: false, offers: false, new: false }}
      />,
    )

    expect(screen.queryByRole('heading', { name: 'المساحات جاهزة للأنشطة المعتمدة' })).not.toBeInTheDocument()
  })

  it('distinguishes a temporary data failure from a genuinely empty catalogue', () => {
    render(<HomeDirectoryEmpty status="unavailable" />)

    expect(screen.getByRole('heading', { name: 'الدليل مش ظاهر بالكامل دلوقتي' })).toBeInTheDocument()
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
    render(
      <HomeQaPreviewBanner
        businessCount={12}
        offerCount={4}
        canManageBusinesses
      />,
    )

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
