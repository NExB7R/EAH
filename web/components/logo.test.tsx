import { fireEvent, render, screen } from '@testing-library/react'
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

  it('reveals the smoke wordmark on touch without removing the lamp source', () => {
    render(<Logo size="lg" variant="full" href={null} />)
    const logo = screen.getByRole('img', { name: 'EAH — اللي نفسك فيه' })

    expect(logo).toHaveAttribute('data-active', 'false')
    fireEvent.pointerDown(logo, { pointerType: 'touch' })
    expect(logo).toHaveAttribute('data-active', 'true')
  })

  it('reveals the compact EAH label after touch', () => {
    render(<Logo size="xs" variant="compact" href={null} />)
    const compactLogo = screen.getByRole('img', { name: 'EAH — اللي نفسك فيه' })

    expect(compactLogo).toHaveAttribute('data-active', 'false')
    fireEvent.pointerDown(compactLogo, { pointerType: 'touch' })
    expect(compactLogo).toHaveAttribute('data-active', 'true')
    expect(screen.getByText('EAH')).toBeInTheDocument()
  })

  it('does not activate the touch reveal for mouse pointer events', () => {
    render(<Logo size="lg" variant="full" href={null} />)
    const logo = screen.getByRole('img', { name: 'EAH — اللي نفسك فيه' })

    fireEvent.pointerDown(logo, { pointerType: 'mouse' })
    expect(logo).toHaveAttribute('data-active', 'false')
  })
})
