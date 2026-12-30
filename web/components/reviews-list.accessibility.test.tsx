import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { replyToReview } from '@/app/reviews/actions'
import ReviewsList from './reviews-list'

vi.mock('./icons', () => ({
  MessageCircleIcon: () => <svg aria-hidden="true" />,
  StarIcon: () => <svg aria-hidden="true" />,
}))

vi.mock('./review-form', () => ({
  default: () => null,
}))

vi.mock('./review-card', () => ({
  default: ({
    review,
    onReply,
  }: {
    review: { id: string }
    onReply: (id: string) => void
  }) => <button onClick={() => onReply(review.id)}>رد على التقييم</button>,
}))

vi.mock('@/app/reviews/actions', () => ({
  replyToReview: vi.fn(),
}))

const replyAction = vi.mocked(replyToReview)

const review = {
  id: 'review-1',
  dimensions: null,
  comment: 'تجربة جيدة',
  status: 'approved',
  created_at: '2026-12-01T12:00:00.000Z',
  merchant_reply: null,
  merchant_reply_at: null,
  reviewer: { display_name: 'مستخدم', avatar_url: null },
}

function renderOwnerReplies() {
  return render(
    <ReviewsList
      businessId="business-1"
      businessType="restaurant"
      subcategory={null}
      slug="local-business"
      reviews={[review]}
      stats={{ count: 0, avg: 0, breakdown: {} }}
      isLoggedIn
      canReview={false}
      hasReviewed={false}
      isOwner
    />,
  )
}

describe('ReviewsList reply accessibility', () => {
  beforeEach(() => {
    replyAction.mockReset()
  })

  it('gives the reply field a persistent accessible name', () => {
    renderOwnerReplies()
    fireEvent.click(screen.getByRole('button', { name: 'رد على التقييم' }))

    expect(screen.getByRole('textbox', { name: 'رد على التقييم' })).toBeInTheDocument()
  })

  it('announces server validation errors and connects them to the reply field', async () => {
    replyAction.mockResolvedValue({ ok: false, error: 'تعذر إرسال الرد.' })
    renderOwnerReplies()
    fireEvent.click(screen.getByRole('button', { name: 'رد على التقييم' }))

    const textarea = screen.getByRole('textbox', { name: 'رد على التقييم' })
    fireEvent.change(textarea, { target: { value: 'رد مناسب على التقييم' } })
    fireEvent.click(screen.getByRole('button', { name: 'رد' }))

    const error = await screen.findByRole('alert')
    expect(error).toHaveTextContent('تعذر إرسال الرد.')
    expect(textarea).toHaveAttribute('aria-invalid', 'true')
    expect(textarea).toHaveAttribute('aria-describedby', 'review-reply-error')
  })
})
