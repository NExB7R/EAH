import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { approveReview } from './actions'
import ModerationRow from './moderation-row'

const { router } = vi.hoisted(() => ({ router: { refresh: vi.fn() } }))

vi.mock('next/navigation', () => ({
  useRouter: () => router,
}))

vi.mock('@/components/icons', () => ({
  StarIcon: () => <svg aria-hidden="true" />,
  CheckCircleIcon: () => <svg aria-hidden="true" />,
  CloseIcon: () => <svg aria-hidden="true" />,
  AlertIcon: () => <svg aria-hidden="true" />,
  UserIcon: () => <svg aria-hidden="true" />,
  StoreIcon: () => <svg aria-hidden="true" />,
}))

vi.mock('./actions', () => ({
  approveReview: vi.fn(),
  rejectReview: vi.fn(),
  deleteReview: vi.fn(),
}))

const approveAction = vi.mocked(approveReview)
const review = {
  id: 'review-1',
  comment: 'تجربة ممتازة وسريعة',
  rating: 4,
  status: 'pending',
  created_at: '2026-12-29T12:00:00.000Z',
  flagged_reason: null,
  user_name: 'مستخدم محلي',
  business_name: 'نشاط محلي',
  business_slug: 'local-business',
}

describe('admin moderation review row', () => {
  beforeEach(() => {
    approveAction.mockReset()
    router.refresh.mockReset()
  })

  it('announces action failures and keeps the review visible', async () => {
    approveAction.mockResolvedValue({ ok: false, error: 'تعذر اعتماد التقييم.' })
    render(<ModerationRow review={review} />)

    expect(screen.getByRole('img', { name: 'التقييم 4 من 5' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /موافقة/ }))

    expect(await screen.findByRole('alert')).toHaveTextContent('تعذر اعتماد التقييم.')
    expect(screen.getByRole('article')).toBeInTheDocument()
    expect(screen.getByText('تجربة ممتازة وسريعة')).toBeInTheDocument()
    expect(router.refresh).not.toHaveBeenCalled()
  })

  it('marks a moderation record busy while an action is pending', async () => {
    let resolveAction: ((value: { ok: false; error: string }) => void) | undefined
    approveAction.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveAction = resolve
        }),
    )
    render(<ModerationRow review={review} />)

    fireEvent.click(screen.getByRole('button', { name: /موافقة/ }))
    expect(screen.getByRole('article')).toHaveAttribute('aria-busy', 'true')

    resolveAction?.({ ok: false, error: 'تعذر اعتماد التقييم.' })
    expect(await screen.findByRole('alert')).toHaveTextContent('تعذر اعتماد التقييم.')
  })
})
