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

  it('introduces smart text and voice search as the second chapter', () => {
    render(<HomeHeroMessages />)

    fireEvent.click(screen.getByRole('button', { name: 'المشهد التالي' }))

    expect(
      screen.getByRole('heading', { name: 'اكتب اللي في بالك... أو قوله بصوتك.' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/بحث ذكي وبحث صوتي/)).toBeInTheDocument()
  })

  it('skips the assistant chapter when EAH AI is disabled', () => {
    render(<HomeHeroMessages assistantEnabled={false} />)

    fireEvent.click(screen.getByRole('button', { name: 'المشهد التالي' }))
    fireEvent.click(screen.getByRole('button', { name: 'المشهد التالي' }))

    expect(screen.getByRole('heading', { name: 'لقيت حاجة عجبتك؟ اعرفها من كل ناحية.' })).toBeInTheDocument()
    expect(screen.queryByText('اسأل EAH AI.')).not.toBeInTheDocument()
  })

  it('lets the visitor pause the finite story and resume it manually', () => {
    render(<HomeHeroMessages />)

    fireEvent.click(screen.getByRole('button', { name: 'إيقاف الحكاية' }))

    expect(screen.getByRole('button', { name: 'استكمال الحكاية' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('lets the visitor move back and replay the complete story', () => {
    render(<HomeHeroMessages />)

    for (let index = 0; index < 6; index += 1) {
      fireEvent.click(screen.getByRole('button', { name: 'المشهد التالي' }))
    }

    expect(screen.getByRole('button', { name: 'إعادة الحكاية' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'المشهد السابق' }))
    expect(
      screen.getByRole('heading', { name: 'التسجيل مجاني... ومفيش عمولة على الطلبات.' }),
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'المشهد التالي' }))
    fireEvent.click(screen.getByRole('button', { name: 'إعادة الحكاية' }))
    expect(
      screen.getByRole('heading', { level: 2, name: 'من قلب شبين القناطر... بدأت الحكاية.' }),
    ).toBeInTheDocument()
  })
})
