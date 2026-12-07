import type { AnchorHTMLAttributes } from 'react'
import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import OffersPage from './page'
import { getActiveOffers } from '@/lib/data'
import { getActiveOfferCount } from '@/lib/data/businesses'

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

vi.mock('@/lib/data', () => ({
  getActiveOffers: vi.fn(),
}))

vi.mock('@/lib/data/businesses', () => ({
  getActiveOfferCount: vi.fn(),
}))

vi.mock('@/lib/fair-ranking', () => ({
  fairOrderOffers: (offers: unknown[]) => offers,
}))

vi.mock('@/components/secondary-hero', () => ({
  default: () => <div data-testid="offers-hero" />,
}))

vi.mock('@/components/offers-strip', () => ({
  OfferCard: ({ offer }: { offer: { title: string } }) => (
    <article data-testid="offer-card">{offer.title}</article>
  ),
}))

describe('OffersPage availability states', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows a genuine empty state when the exact count and list are both empty', async () => {
    vi.mocked(getActiveOffers).mockResolvedValue([])
    vi.mocked(getActiveOfferCount).mockResolvedValue(0)

    render(await OffersPage({ searchParams: Promise.resolve({}) }))

    expect(screen.getByRole('heading', { name: 'لسه مفيش عروض متاحة' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'اكتشف الأنشطة' })).toHaveAttribute(
      'href',
      '/explore',
    )
  })

  it('shows an unavailable state when the list is empty and the exact count failed', async () => {
    vi.mocked(getActiveOffers).mockResolvedValue([])
    vi.mocked(getActiveOfferCount).mockResolvedValue(null)

    render(await OffersPage({ searchParams: Promise.resolve({}) }))

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'تعذّر تحميل العروض' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'مركز المساعدة' })).toHaveAttribute('href', '/help')
  })

  it('keeps loaded offers visible when only the exact-count query fails', async () => {
    vi.mocked(getActiveOffers).mockResolvedValue([
      {
        id: 'offer-1',
        title: 'عرض اختبار محلي',
        description: null,
        price: null,
        image_url: null,
        starts_at: null,
        ends_at: null,
        created_at: '2026-12-06T10:00:00.000Z',
        business: null,
      },
    ])
    vi.mocked(getActiveOfferCount).mockResolvedValue(null)

    render(await OffersPage({ searchParams: Promise.resolve({}) }))

    expect(screen.getByTestId('offer-card')).toHaveTextContent('عرض اختبار محلي')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows an unavailable state when the count proves rows exist but the list is empty', async () => {
    vi.mocked(getActiveOffers).mockResolvedValue([])
    vi.mocked(getActiveOfferCount).mockResolvedValue(2)

    render(await OffersPage({ searchParams: Promise.resolve({}) }))

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'تعذّر تحميل العروض' })).toBeInTheDocument()
  })

  it('shows an unavailable state when the list request rejects', async () => {
    vi.mocked(getActiveOffers).mockRejectedValue(new Error('temporary offers read failure'))
    vi.mocked(getActiveOfferCount).mockResolvedValue(0)

    render(await OffersPage({ searchParams: Promise.resolve({}) }))

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'تعذّر تحميل العروض' })).toBeInTheDocument()
  })
})
