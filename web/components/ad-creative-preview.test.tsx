import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import AdCreativePreview from './ad-creative-preview'

vi.mock('./wm-image', () => ({
  default: ({ src, alt }: { src: string; alt?: string }) => (
    <img data-testid="preview-image" src={src} alt={alt ?? ''} />
  ),
}))

describe('AdCreativePreview', () => {
  it('shows the creative using validated image and destination URLs', () => {
    render(
      <AdCreativePreview
        title="عرض افتتاح الفرع"
        imageUrl="https://cdn.example.com/ad.jpg"
        linkUrl="https://example.com/offer"
        businessName="مطعم محلي"
        placementName="بانر الرئيسية"
      />,
    )

    expect(screen.getByRole('img', { name: 'عرض افتتاح الفرع' })).toHaveAttribute(
      'src',
      'https://cdn.example.com/ad.jpg',
    )
    expect(screen.getByText('عرض افتتاح الفرع')).toBeInTheDocument()
    expect(screen.getByText('مطعم محلي')).toBeInTheDocument()
    expect(screen.getByText('المساحة: بانر الرئيسية')).toBeInTheDocument()
    expect(screen.getByText('رابط الوجهة مضاف')).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('can omit the card title when the surrounding moderation card already names the ad', () => {
    render(<AdCreativePreview title="عرض افتتاح الفرع" showTitle={false} />)

    expect(screen.queryByText('عرض افتتاح الفرع')).not.toBeInTheDocument()
    expect(screen.getByText('اسم النشاط')).toBeInTheDocument()
    expect(screen.getByText('تصوّر تقريبي')).toBeInTheDocument()
  })

  it('does not load unsafe image or destination URLs', () => {
    render(
      <AdCreativePreview
        title="عرض خاص"
        imageUrl="javascript:alert(1)"
        linkUrl="data:text/html,unsafe"
      />,
    )

    expect(screen.queryByTestId('preview-image')).not.toBeInTheDocument()
    expect(screen.getByText('رابط صورة الإعلان غير صالح؛ لم يتم تحميلها في المعاينة.')).toBeInTheDocument()
    expect(screen.getByText('رابط الوجهة غير صالح؛ لن يتم استخدامه.')).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('shows a useful draft placeholder before the seller enters content', () => {
    render(<AdCreativePreview title="" />)

    expect(screen.getByText('عنوان الإعلان هيظهر هنا')).toBeInTheDocument()
    expect(screen.getByText('صفحة النشاط')).toBeInTheDocument()
  })
})
