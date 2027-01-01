import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import HomeHeroMessages from './home-hero-messages'

describe('HomeHeroMessages', () => {
  it('starts with a clear local-discovery message and accessible controls', () => {
    render(<HomeHeroMessages />)

    expect(screen.getByRole('region', { name: 'مميزات EAH' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'بتدور على حاجة؟ نوّرنا على طلبك!' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'الميزة التالية' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'إيقاف عرض المميزات' })).toBeInTheDocument()
  })

  it('lets the visitor move between feature scenes without waiting for auto-rotation', () => {
    render(<HomeHeroMessages />)

    fireEvent.click(screen.getByRole('button', { name: 'الميزة التالية' }))

    expect(screen.getByRole('heading', { level: 2, name: 'مطاعم وصيدليات وخدمات... اختار اللي يناسبك!' })).toBeInTheDocument()
  })

  it('exposes every feature as a directly selectable progress control', () => {
    render(<HomeHeroMessages />)

    fireEvent.click(screen.getByRole('button', { name: 'عرض: الموقع' }))

    expect(screen.getByRole('heading', { level: 2, name: 'عايز تعرف المكان فين؟ شوفه على الخريطة!' })).toBeInTheDocument()
  })

  it('allows the visitor to pause automatic message rotation', () => {
    render(<HomeHeroMessages />)

    fireEvent.click(screen.getByRole('button', { name: 'إيقاف عرض المميزات' }))

    expect(screen.getByRole('button', { name: 'استئناف عرض المميزات' })).toHaveAttribute('aria-pressed', 'true')
  })
})
