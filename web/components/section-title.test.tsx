import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import SectionTitle from './section-title'

function MockIcon({ size = 20 }: { size?: number }) {
  return <svg width={size} height={size} data-testid="section-icon" />
}

describe('SectionTitle', () => {
  it('renders the section name as the page heading', () => {
    render(<SectionTitle label="العروض" Icon={MockIcon} tone="purple" />)

    expect(screen.getByRole('heading', { level: 1, name: 'العروض' })).toBeInTheDocument()
  })

  it('renders the supplied count label without inventing a suffix', () => {
    render(
      <SectionTitle
        label="EAH المميز"
        Icon={MockIcon}
        count={12}
        countLabel="نشاط منشور"
      />,
    )

    expect(screen.getByText('12 نشاط منشور')).toBeInTheDocument()
  })

  it('keeps the decorative icon and line out of the accessibility tree', () => {
    render(<SectionTitle label="قريب منك" Icon={MockIcon} tone="purple" />)

    expect(screen.getByRole('heading', { name: 'قريب منك' })).toBeInTheDocument()
    expect(screen.getByTestId('section-icon').closest('[aria-hidden="true"]')).toBeInTheDocument()
  })
})
