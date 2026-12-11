import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import AiWidget from './ai-widget'

describe('AiWidget focus management', () => {
  it('moves focus into the dialog without aria-hiding the focused launcher', () => {
    render(<AiWidget />)

    const launcher = screen.getByRole('button', { name: 'فتح EAH AI' })
    launcher.focus()
    fireEvent.click(launcher)

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(launcher).not.toHaveAttribute('aria-hidden')
    expect(screen.getByPlaceholderText('اكتب سؤالك…')).toHaveFocus()
  })

  it('opens EAH AI from the mobile dock action', () => {
    render(<AiWidget />)

    act(() => {
      window.dispatchEvent(new CustomEvent('eah:open-ai'))
    })

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('اكتب سؤالك…')).toHaveFocus()
  })

  it('hides the launcher from pointer and keyboard access while the main menu is open', () => {
    render(<AiWidget />)

    const launcher = screen.getByRole('button', { name: 'فتح EAH AI' })
    expect(launcher).toHaveAttribute('tabindex', '0')

    act(() => {
      window.dispatchEvent(new CustomEvent('eah:menu-state', { detail: { open: true } }))
    })

    expect(launcher).toHaveAttribute('aria-hidden', 'true')
    expect(launcher).toHaveAttribute('tabindex', '-1')

    act(() => {
      window.dispatchEvent(new CustomEvent('eah:menu-state', { detail: { open: false } }))
    })

    expect(launcher).not.toHaveAttribute('aria-hidden')
    expect(launcher).toHaveAttribute('tabindex', '0')
  })

  it('restores focus to the launcher when the dialog closes', () => {
    render(<AiWidget />)

    const launcher = screen.getByRole('button', { name: 'فتح EAH AI' })
    launcher.focus()
    fireEvent.click(launcher)
    fireEvent.click(screen.getByRole('button', { name: 'إغلاق' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(launcher).toHaveFocus()
  })
})
