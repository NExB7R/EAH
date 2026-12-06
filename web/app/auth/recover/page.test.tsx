import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import RecoverPage from './page'

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
  }: {
    href: string
    children: React.ReactNode
  }) => <a href={href}>{children}</a>,
}))

describe('RecoverPage', () => {
  it('explains that self-service recovery is unavailable without implying a reset was sent', () => {
    render(<RecoverPage />)

    expect(
      screen.getByRole('heading', { name: 'الاسترجاع الذاتي غير متاح حاليًا' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/لم يتم إرسال رمز تحقق أو تغيير كلمة السر/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'مركز المساعدة' })).toHaveAttribute('href', '/help')
    expect(screen.getByRole('link', { name: 'رجوع لتسجيل الدخول' })).toHaveAttribute(
      'href',
      '/auth',
    )
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
