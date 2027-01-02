import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import HomeHeroMessages from './home-hero-messages'

afterEach(() => {
  vi.useRealTimers()
})

describe('HomeHeroMessages', () => {
  it('opens the EAH story without starting playback automatically', () => {
    vi.useFakeTimers()
    render(<HomeHeroMessages />)

    expect(screen.getByRole('region', { name: 'حكاية EAH' })).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 2, name: 'من قلب شبين القناطر... بدأت الحكاية.' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'المشهد التالي' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'تشغيل الحكاية' })).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(30_000)
    })

    expect(
      screen.getByRole('heading', { level: 2, name: 'من قلب شبين القناطر... بدأت الحكاية.' }),
    ).toBeInTheDocument()
  })

  it('plays only after an explicit request and stops when the visitor navigates manually', () => {
    vi.useFakeTimers()
    render(<HomeHeroMessages />)

    fireEvent.click(screen.getByRole('button', { name: 'تشغيل الحكاية' }))
    expect(screen.getByRole('button', { name: 'إيقاف الحكاية' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    act(() => {
      vi.advanceTimersByTime(5200)
    })
    expect(
      screen.getByRole('heading', { name: 'مش لازم تعرف اسم المكان... اكتب أو قوله بصوتك.' }),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'المشهد التالي' }))
    expect(
      screen.getByRole('heading', { name: 'محتار تبدأ منين؟ اسأل EAH AI.' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'تشغيل الحكاية' })).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(20_000)
    })
    expect(
      screen.getByRole('heading', { name: 'محتار تبدأ منين؟ اسأل EAH AI.' }),
    ).toBeInTheDocument()
  })

  it('keeps manual navigation available when reduced motion is preferred', () => {
    const originalDescriptor = Object.getOwnPropertyDescriptor(window, 'matchMedia')
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: vi.fn().mockReturnValue({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }),
    })

    try {
      render(<HomeHeroMessages />)

      expect(screen.queryByRole('button', { name: 'تشغيل الحكاية' })).not.toBeInTheDocument()
      fireEvent.click(screen.getByRole('button', { name: 'المشهد التالي' }))
      expect(
        screen.getByRole('heading', {
          name: 'مش لازم تعرف اسم المكان... اكتب أو قوله بصوتك.',
        }),
      ).toBeInTheDocument()
    } finally {
      if (originalDescriptor) {
        Object.defineProperty(window, 'matchMedia', originalDescriptor)
      } else {
        Reflect.deleteProperty(window, 'matchMedia')
      }
    }
  })

  it('introduces Egyptian Arabic text and voice discovery as the second chapter', () => {
    render(<HomeHeroMessages />)

    fireEvent.click(screen.getByRole('button', { name: 'المشهد التالي' }))

    expect(
      screen.getByRole('heading', { name: 'مش لازم تعرف اسم المكان... اكتب أو قوله بصوتك.' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/تصنيفات وفلاتر/)).toBeInTheDocument()
  })

  it('skips the assistant chapter when EAH AI is disabled', () => {
    render(<HomeHeroMessages assistantEnabled={false} />)

    fireEvent.click(screen.getByRole('button', { name: 'المشهد التالي' }))
    fireEvent.click(screen.getByRole('button', { name: 'المشهد التالي' }))

    expect(
      screen.getByRole('heading', { name: 'والقريب منك؟ يبقى أقرب وأسهل.' }),
    ).toBeInTheDocument()
    expect(screen.queryByText('اسأل EAH AI.')).not.toBeInTheDocument()
  })

  it('skips the QR chapter when the feature is disabled', () => {
    render(<HomeHeroMessages qrEnabled={false} />)

    for (let index = 0; index < 11; index += 1) {
      fireEvent.click(screen.getByRole('button', { name: 'المشهد التالي' }))
    }

    expect(
      screen.getByRole('heading', { name: 'الثقة مش مجرد رقم... وكل مؤشر له دليل.' }),
    ).toBeInTheDocument()
    expect(screen.queryByText(/حمّله PNG/)).not.toBeInTheDocument()
  })

  it('links activity owners to the official contact page to suggest a missing category', () => {
    render(<HomeHeroMessages />)

    for (let index = 0; index < 9; index += 1) {
      fireEvent.click(screen.getByRole('button', { name: 'المشهد التالي' }))
    }

    expect(
      screen.getByRole('heading', { name: 'نشاطك مش موجود؟ اقترح علينا فكرتك.' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'اقترح نشاطك أو فكرتك' })).toHaveAttribute(
      'href',
      '/contact',
    )
  })

  it('lets the visitor reach the finale, move back, and replay the complete story', () => {
    render(<HomeHeroMessages />)

    for (let index = 0; index < 13; index += 1) {
      fireEvent.click(screen.getByRole('button', { name: 'المشهد التالي' }))
    }

    expect(screen.getByRole('button', { name: 'إعادة الحكاية' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'المشهد السابق' }))
    expect(
      screen.getByRole('heading', { name: 'الثقة مش مجرد رقم... وكل مؤشر له دليل.' }),
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'المشهد التالي' }))
    fireEvent.click(screen.getByRole('button', { name: 'إعادة الحكاية' }))
    expect(
      screen.getByRole('heading', { level: 2, name: 'من قلب شبين القناطر... بدأت الحكاية.' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'إيقاف الحكاية' })).toBeInTheDocument()
  })
})
