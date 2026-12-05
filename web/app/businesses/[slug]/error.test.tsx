import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { reportError } from '@/lib/logging/client'
import BusinessError from './error'

vi.mock('@/lib/logging/client', () => ({
  reportError: vi.fn(),
}))

describe('Business detail error boundary', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('logs the route error with its digest for correlation', async () => {
    const error = Object.assign(new Error('Business detail query failed'), {
      digest: '2582365380',
    })

    render(<BusinessError error={error} reset={vi.fn()} />)

    await waitFor(() => {
      expect(reportError).toHaveBeenCalledTimes(1)
      expect(reportError).toHaveBeenCalledWith({
        message: 'Business detail query failed [digest:2582365380]',
        stack: error.stack,
        severity: 'high',
      })
    })

    expect(screen.getByText(/2582365380/)).toBeInTheDocument()
  })

  it('uses a safe fallback message when the error has no message or digest', async () => {
    const error = new Error('')

    render(<BusinessError error={error} reset={vi.fn()} />)

    await waitFor(() => {
      expect(reportError).toHaveBeenCalledWith({
        message: 'Business details route failed',
        stack: error.stack,
        severity: 'high',
      })
    })
  })

  it('retries the failed route when the retry button is pressed', () => {
    const reset = vi.fn()

    render(<BusinessError error={new Error('temporary failure')} reset={reset} />)
    fireEvent.click(screen.getByRole('button', { name: /حاول تاني/ }))

    expect(reset).toHaveBeenCalledTimes(1)
  })
})
