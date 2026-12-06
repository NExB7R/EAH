import type { AnchorHTMLAttributes } from 'react'
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import HomeDirectoryEmpty, { HomeSectionsFallback } from './home-directory-empty'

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
  it('shows useful directory content without inventing public activities', () => {
    render(<HomeDirectoryEmpty status="empty" />)

    expect(screen.getByRole('heading', { name: 'دليلك المحلي بيبدأ من هنا' })).toBeInTheDocument()
    expect(screen.getByText('بنعرض الأنشطة المنشورة والمعتمدة فقط')).toBeInTheDocument()
    const exploreLinks = screen.getAllByRole('link', { name: /استكشف الدليل/ })
    expect(exploreLinks.length).toBeGreaterThan(0)
    exploreLinks.forEach((link) => expect(link).toHaveAttribute('href', '/explore'))
    const addBusinessLinks = screen.getAllByRole('link', { name: /أضف نشاطك/ })
    expect(addBusinessLinks.length).toBeGreaterThan(0)
    addBusinessLinks.forEach((link) => expect(link).toHaveAttribute('href', '/merchant/apply'))

    const directory = screen.getByRole('region', { name: 'دليلك المحلي بيبدأ من هنا' })
    expect(within(directory).getByRole('link', { name: /مطاعم/ })).toHaveAttribute(
      'href',
      '/explore?type=restaurant',
    )
    expect(
      within(directory).getByRole('link', { name: /صيدليات/ }),
    ).toHaveAttribute('href', '/explore?type=pharmacy')
    expect(
      within(directory).getByRole('link', { name: /مكاتب التوصيل/ }),
    ).toHaveAttribute('href', '/explore?type=delivery_office')
    expect(
      within(directory).getByRole('link', { name: /أنشطة أخرى/ }),
    ).toHaveAttribute('href', '/explore?type=misc')

    expect(screen.getByRole('link', { name: /ابحث برقم النشاط/ })).toHaveAttribute(
      'href',
      '/find',
    )
  })

  it('distinguishes a temporary data failure from a genuinely empty catalogue', () => {
    render(<HomeDirectoryEmpty status="unavailable" />)

    expect(
      screen.getByRole('heading', { name: 'الدليل مش ظاهر بالكامل دلوقتي' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/حصل تعذّر مؤقت أثناء تحميل الأنشطة/)).toBeInTheDocument()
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
