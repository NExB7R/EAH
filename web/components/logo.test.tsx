import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Logo from './logo'

describe('Logo', () => {
  it('renders the lantern and a readable EAH wordmark', () => {
    const { container } = render(<Logo size="lg" variant="full" href={null} />)

    expect(screen.getByRole('img', { name: 'EAH — اللي نفسك فيه' })).toHaveTextContent('EAH')
    expect(container.querySelector('svg')).toBeInTheDocument()
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('reveals the compact wordmark after a touch interaction', () => {
    render(<Logo size="xs" variant="compact" href={null} />)
    const compactLogo = screen.getByRole('img', { name: 'EAH — اللي نفسك فيه' })

    expect(compactLogo).toHaveAttribute('data-active', 'false')
    fireEvent.pointerDown(compactLogo, { pointerType: 'touch' })
    expect(compactLogo).toHaveAttribute('data-active', 'true')
  })
})
