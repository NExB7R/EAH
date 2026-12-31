import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ExploreOpening from './explore-opening'

describe('ExploreOpening', () => {
  it('presents discovery as the page heading and preserves the supplied search controls', () => {
    render(
      <ExploreOpening contextLabel="اكتشف" resultCount={12}>
        <form aria-label="بحث الأنشطة" />
      </ExploreOpening>,
    )

    expect(screen.getByRole('heading', { level: 1, name: 'اكتشف عالمك' })).toBeInTheDocument()
    expect(screen.getByRole('form', { name: 'بحث الأنشطة' })).toBeInTheDocument()
    expect(screen.getByText(new Intl.NumberFormat('ar-EG').format(12))).toBeInTheDocument()
  })

  it('keeps the search term visible without rewriting it', () => {
    render(
      <ExploreOpening contextLabel="نتائج البحث" resultCount={3} query="صيدلية قريبة">
        <div />
      </ExploreOpening>,
    )

    expect(screen.getByText('صيدلية قريبة')).toBeInTheDocument()
    expect(screen.getByText('نتائج البحث')).toBeInTheDocument()
  })

  it('does not turn an unavailable catalogue into a false zero count', () => {
    render(
      <ExploreOpening contextLabel="اكتشف" resultCount={null}>
        <div />
      </ExploreOpening>,
    )

    expect(screen.getByText('النتائج غير متاحة مؤقتًا')).toBeInTheDocument()
    expect(screen.queryByText('0')).not.toBeInTheDocument()
  })


  it('shows a real zero when the catalogue was loaded successfully and has no matches', () => {
    render(
      <ExploreOpening contextLabel="اكتشف" resultCount={0}>
        <div />
      </ExploreOpening>,
    )

    expect(
      screen.getByLabelText(`${new Intl.NumberFormat('ar-EG').format(0)} نتيجة ظاهرة`),
    ).toBeInTheDocument()
  })

  it('keeps its decorative route illustration out of the accessibility tree', () => {
    const { container } = render(
      <ExploreOpening contextLabel="اكتشف" resultCount={0}>
        <div />
      </ExploreOpening>,
    )

    expect(container.querySelector('[aria-hidden="true"] svg')).toBeInTheDocument()
  })
})
