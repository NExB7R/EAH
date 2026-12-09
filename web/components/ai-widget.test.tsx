import { fireEvent, render, screen } from '@testing-library/react'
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
