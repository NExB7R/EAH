import type { AnchorHTMLAttributes } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import MenuDrawer from './menu-drawer'
import type { UserSession } from '@/lib/data/user'

const mockRouter = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  refresh: vi.fn(),
}))

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}))

vi.mock('next/navigation', () => ({
  usePathname: () => '/account',
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => mockRouter,
}))

vi.mock('./logo', () => ({
  default: () => <span aria-label="EAH">EAH</span>,
}))

vi.mock('./avatar', () => ({
  default: () => <span aria-label="صورة الحساب">صورة الحساب</span>,
}))

vi.mock('./global-share-action', () => ({
  default: () => null,
}))

const testSession: UserSession = {
  userId: 'user-1',
  email: null,
  displayName: 'مستخدم اختباري',
  phone: null,
  avatarUrl: null,
  role: 'customer',
  hasBusiness: false,
  hasActiveAds: false,
  notifCount: 0,
  phoneVerified: false,
  isVerified: false,
  isPaidMember: false,
  emailVerified: false,
  trustScore: 50,
  trustTier: 'member',
  streakDays: 0,
  legendPoints: 0,
  isPremium: false,
  premiumUntil: null,
  displayNameMode: 'real',
  alias: null,
  hideAvatar: false,
  hideFavorites: false,
  hideFollowing: false,
}

function renderDrawer() {
  return render(
    <MenuDrawer
      open
      onClose={vi.fn()}
      session={testSession}
      contactLinks={{
        enabled: false,
        supportWhatsappUrl: null,
        whatsappChannelUrl: null,
        facebookUrl: null,
      }}
    />,
  )
}

describe('MenuDrawer logout', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('confirms the server logout before clearing the client navigation state', async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    renderDrawer()
    fireEvent.click(screen.getByRole('button', { name: 'خروج' }))

    await waitFor(() => expect(mockRouter.replace).toHaveBeenCalledWith('/'))
    expect(mockRouter.refresh).toHaveBeenCalledOnce()
    expect(fetch).toHaveBeenCalledWith(
      '/auth/logout',
      expect.objectContaining({
        method: 'POST',
        headers: { Accept: 'application/json' },
        credentials: 'same-origin',
        cache: 'no-store',
      }),
    )
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('keeps the session UI and reports a failed server response', async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify({ ok: false }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    renderDrawer()
    fireEvent.click(screen.getByRole('button', { name: 'خروج' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('حسابك ما زال مفتوحًا')
    expect(mockRouter.replace).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'خروج' })).toBeEnabled()
  })

  it('reports network failure instead of silently swallowing it', async () => {
    vi.mocked(fetch).mockRejectedValue(new Error('network unavailable'))

    renderDrawer()
    fireEvent.click(screen.getByRole('button', { name: 'خروج' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('تعذّر تسجيل الخروج')
    expect(mockRouter.refresh).not.toHaveBeenCalled()
  })
})
