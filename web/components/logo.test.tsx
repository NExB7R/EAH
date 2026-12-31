import { createEvent, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Logo from './logo'

describe('Logo', () => {
  it('uses the supplied smoke wordmark and standalone lantern source images', () => {
    const { container } = render(<Logo size="lg" variant="full" href={null} />)
    const logo = screen.getByRole('img', { name: 'EAH — اللي نفسك فيه' })
    expect(logo).toHaveAttribute('data-variant', 'full')
    expect(container.querySelector('img[src="/eah-word.webp"]')).toBeInTheDocument()
    expect(container.querySelector('img[src="/eah-crown.webp"]')).toBeInTheDocument()
    expect(container.querySelector('svg')).not.toBeInTheDocument()
  })

  it('reveals the complete smoke artwork after touch', () => {
    render(<Logo size="lg" variant="full" href={null} />)
    const logo = screen.getByRole('img', { name: 'EAH — اللي نفسك فيه' })
    fireEvent.pointerDown(logo, { pointerType: 'touch' })
    expect(logo).toHaveAttribute('data-active', 'true')
  })

  it('uses the same original art in compact headers and menus', () => {
    const { container } = render(<Logo size="xs" variant="compact" href={null} />)
    expect(container.querySelector('img[src="/eah-word.webp"]')).toBeInTheDocument()
    expect(container.querySelector('img[src="/eah-crown.webp"]')).toBeInTheDocument()
    expect(container.querySelector('b')).not.toBeInTheDocument()
  })

  it('reveals on the first tap and preserves navigation on the next tap', () => {
    render(<a href="/"><Logo size="xs" variant="compact" href={null} /></a>)
    const logo = screen.getByRole('img', { name: 'EAH — اللي نفسك فيه' })
    fireEvent.pointerDown(logo, { pointerType: 'touch' })
    const firstClick = createEvent.click(logo)
    fireEvent(logo, firstClick)
    expect(firstClick.defaultPrevented).toBe(true)
    expect(logo).toHaveAttribute('data-active', 'true')
    fireEvent.pointerDown(logo, { pointerType: 'touch' })
    const secondClick = createEvent.click(logo)
    fireEvent(logo, secondClick)
    expect(secondClick.defaultPrevented).toBe(false)
  })

  it('does not activate on mouse pointer down', () => {
    render(<Logo size="lg" variant="full" href={null} />)
    const logo = screen.getByRole('img', { name: 'EAH — اللي نفسك فيه' })
    fireEvent.pointerDown(logo, { pointerType: 'mouse' })
    expect(logo).toHaveAttribute('data-active', 'false')
  })
})
