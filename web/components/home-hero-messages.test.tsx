import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import HomeHeroMessages from './home-hero-messages'

describe('HomeHeroMessages', () => {
  it('opens the EAH story with a clear local promise and accessible controls', () => {
    render(<HomeHeroMessages />)

    expect(screen.getByRole('region', { name: 'حكاية EAH' })).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 2, name: 'من قلب شبين القناطر... بدأت الحكاية.' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'المشهد التالي' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'إيقاف الحكاية' })).toBeInTheDocument()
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

    for (let index = 0; index < 10; index += 1) {
      fireEvent.click(screen.getByRole('button', { name: 'المشهد التالي' }))
    }

    expect(
      screen.getByRole('heading', { name: 'الثقة مش مجرد رقم... وكل مؤشر له دليل.' }),
    ).toBeInTheDocument()
    expect(screen.queryByText(/حمّله PNG/)).not.toBeInTheDocument()
  })

  it('invites a missing activity type or new project to be reviewed', () => {
    render(<HomeHeroMessages />)

    for (let index = 0; index < 9; index += 1) {
      fireEvent.click(screen.getByRole('button', { name: 'المشهد التالي' }))
    }

    expect(
      screen.getByRole('heading', { name: 'نشاطك مش موجود؟ اقترح علينا فكرتك.' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/نراجع الفكرة ونقيّم أنسب تصنيف أو قسم/)).toBeInTheDocument()
  })

  it('lets the visitor pause the finite story and resume it manually', () => {
    render(<HomeHeroMessages />)

    fireEvent.click(screen.getByRole('button', { name: 'إيقاف الحكاية' }))

    expect(screen.getByRole('button', { name: 'استكمال الحكاية' })).toHaveAttribute(
      'aria-pressed',
      'true',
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
  })
})
