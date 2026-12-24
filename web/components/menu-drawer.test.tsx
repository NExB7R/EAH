import { useState, type AnchorHTMLAttributes } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import MenuDrawer, { getMenuDrawerFocusableElements } from './menu-drawer'
import type { UserSession } from '@/lib/data/user'

const navigationState = vi.hoisted(() => ({ pathname: '/trust', search: '' }))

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
  usePathname: () => navigationState.pathname,
  useSearchParams: () => new URLSearchParams(navigationState.search),
  useRouter: () => ({ push: vi.fn() }),
}))

vi.mock('./logo', () => ({
  default: () => <span aria-label="EAH">EAH</span>,
}))

vi.mock('./global-share-action', () => ({
  default: () => null,
}))

const createSession = (role: UserSession['role']): UserSession => ({
  userId: 'signed-in-user',
  email: null,
  displayName: 'مستخدم EAH',
  phone: null,
  avatarUrl: null,
  role,
  hasBusiness: role === 'merchant',
  hasActiveAds: false,
  notifCount: 0,
  phoneVerified: false,
  isVerified: false,
  isPaidMember: false,
  emailVerified: false,
  trustScore: 0,
  trustTier: 'member',
  streakDays: 0,
  legendPoints: 0,
  isPremium: false,
  premiumUntil: null,
  displayNameMode: 'anonymous',
  alias: null,
  hideAvatar: false,
  hideFavorites: false,
  hideFollowing: false,
})

describe('MenuDrawer platform updates navigation', () => {
  it.each(['customer', 'merchant', 'super_admin'] as const)(
    'shows platform updates to the signed-in %s role',
    (role) => {
      navigationState.pathname = '/account'
      navigationState.search = ''
      render(
        <MenuDrawer
          open
          onClose={vi.fn()}
          session={createSession(role)}
          contactLinks={{
            enabled: false,
            supportWhatsappUrl: null,
            whatsappChannelUrl: null,
            facebookUrl: null,
          }}
        />,
      )

      expect(screen.getByRole('link', { name: 'تحديثات المنصة' })).toHaveAttribute(
        'href',
        '/account/updates',
      )
    },
  )

  it('does not expose the signed-in updates link to visitors', () => {
    navigationState.pathname = '/trust'
    navigationState.search = ''
    render(
      <MenuDrawer
        open
        onClose={vi.fn()}
        session={null}
        contactLinks={{
          enabled: false,
          supportWhatsappUrl: null,
          whatsappChannelUrl: null,
          facebookUrl: null,
        }}
      />,
    )

    expect(screen.queryByRole('link', { name: 'تحديثات المنصة' })).not.toBeInTheDocument()
  })
})

describe('MenuDrawer trust navigation', () => {
  it('places public trust standards with EAH information', () => {
    navigationState.pathname = '/trust'
    navigationState.search = ''
    render(
      <MenuDrawer
        open
        onClose={vi.fn()}
        session={null}
        contactLinks={{
          enabled: false,
          supportWhatsappUrl: null,
          whatsappChannelUrl: null,
          facebookUrl: null,
        }}
      />,
    )

    const trustLink = screen.getByRole('link', { name: 'معايير الثقة والتوثيق' })

    expect(trustLink).toHaveAttribute('href', '/trust')
    expect(trustLink).toHaveAttribute('aria-current', 'page')
    expect(trustLink.closest('ul')?.textContent).toContain('مين إحنا')
    expect(trustLink.closest('ul')?.textContent).toContain('مركز المساعدة')
    expect(screen.queryByText('الثقة والشفافية')).not.toBeInTheDocument()
  })
})


describe('MenuDrawer public utility navigation', () => {
  it('exposes phone search and the help center from the drawer', () => {
    render(
      <MenuDrawer
        open
        onClose={vi.fn()}
        session={null}
        contactLinks={{
          enabled: false,
          supportWhatsappUrl: null,
          whatsappChannelUrl: null,
          facebookUrl: null,
        }}
      />,
    )

    expect(screen.getByRole('link', { name: 'ابحث برقم' })).toHaveAttribute('href', '/find')
    expect(screen.getByRole('link', { name: 'مركز المساعدة' })).toHaveAttribute('href', '/help')
  })
})

describe('MenuDrawer QA preview navigation', () => {
  it('shows the QA catalogue shortcuts to the admin and marks the active route', () => {
    navigationState.pathname = '/explore'
    navigationState.search = 'qaPreview=1'

    render(
      <MenuDrawer
        open
        onClose={vi.fn()}
        session={{
          userId: 'admin-id',
          email: null,
          displayName: 'EAH Admin',
          phone: null,
          avatarUrl: null,
          role: 'super_admin',
          hasBusiness: false,
          hasActiveAds: false,
          notifCount: 0,
          phoneVerified: false,
          isVerified: false,
          isPaidMember: false,
          emailVerified: false,
          trustScore: 0,
          trustTier: '',
          streakDays: 0,
          legendPoints: 0,
          isPremium: false,
          premiumUntil: null,
          displayNameMode: 'anonymous',
          alias: null,
          hideAvatar: false,
          hideFavorites: false,
          hideFollowing: false,
        }}
        contactLinks={{
          enabled: false,
          supportWhatsappUrl: null,
          whatsappChannelUrl: null,
          facebookUrl: null,
        }}
      />,
    )

    expect(screen.getByText('معاينة البيانات التجريبية')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'الرئيسية — بيانات الاختبار' })).toHaveAttribute(
      'href',
      '/?qaPreview=1',
    )
    expect(screen.getByRole('link', { name: 'اكتشف — بيانات الاختبار' })).toHaveAttribute(
      'href',
      '/explore?qaPreview=1',
    )
    expect(screen.getByRole('link', { name: 'العروض التجريبية' })).toHaveAttribute(
      'href',
      '/offers?qaPreview=1',
    )
    expect(screen.getByRole('link', { name: 'الأنشطة الجديدة التجريبية' })).toHaveAttribute(
      'href',
      '/new?qaPreview=1',
    )
    expect(screen.getByRole('link', { name: 'قريب منك — تجريبي' })).toHaveAttribute(
      'href',
      '/nearby?qaPreview=1',
    )
    expect(screen.getByRole('link', { name: 'الترند — تجريبي' })).toHaveAttribute(
      'href',
      '/trends?qaPreview=1',
    )
    expect(screen.getByRole('link', { name: 'المميز — تجريبي' })).toHaveAttribute(
      'href',
      '/featured?qaPreview=1',
    )
    const seasonalPreviewGroup = screen.getByText('معاينة إصدارات رمضان والعيد')
    expect(seasonalPreviewGroup).toBeInTheDocument()
    fireEvent.click(seasonalPreviewGroup)
    expect(screen.getByRole('link', { name: 'رمضان 1448' })).toHaveAttribute(
      'href',
      '/?campaignPreview=ramadan-2027',
    )
    expect(screen.getByRole('link', { name: 'عيد الفطر 1448' })).toHaveAttribute(
      'href',
      '/?campaignPreview=eid-fitr-2027',
    )
    expect(screen.getByRole('link', { name: 'اكتشف — بيانات الاختبار' })).toHaveAttribute(
      'aria-current',
      'page',
    )

  })

  it('does not expose QA shortcuts to a visitor when the private preview gate is closed', () => {
    navigationState.pathname = '/trust'
    navigationState.search = ''

    render(
      <MenuDrawer
        open
        onClose={vi.fn()}
        session={null}
        contactLinks={{
          enabled: false,
          supportWhatsappUrl: null,
          whatsappChannelUrl: null,
          facebookUrl: null,
        }}
      />,
    )

    expect(screen.queryByText('معاينة البيانات التجريبية')).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'اكتشف — بيانات الاختبار' })).not.toBeInTheDocument()
  })

  it('shows QA preview shortcuts to a visitor when the server authorizes the private preview', () => {
    navigationState.pathname = '/trust'
    navigationState.search = ''

    render(
      <MenuDrawer
        open
        onClose={vi.fn()}
        session={null}
        qaPreviewAvailable
        contactLinks={{
          enabled: false,
          supportWhatsappUrl: null,
          whatsappChannelUrl: null,
          facebookUrl: null,
        }}
      />,
    )

    expect(screen.getByText('معاينة البيانات التجريبية')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'اكتشف — بيانات الاختبار' })).toHaveAttribute(
      'href',
      '/explore?qaPreview=1',
    )
    expect(screen.queryByText('معاينة إصدارات رمضان والعيد')).not.toBeInTheDocument()
  })
})



function FocusManagementHarness() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        فتح القائمة
      </button>
      <MenuDrawer
        open={open}
        onClose={() => setOpen(false)}
        session={null}
        contactLinks={{
          enabled: false,
          supportWhatsappUrl: null,
          whatsappChannelUrl: null,
          facebookUrl: null,
        }}
      />
    </>
  )
}

describe('MenuDrawer focus management', () => {
  it('closes on Escape, restores focus to its trigger, and releases scroll lock', () => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'scroll'

    render(<FocusManagementHarness />)
    const trigger = screen.getByRole('button', { name: 'فتح القائمة' })
    trigger.focus()
    fireEvent.click(trigger)

    const drawer = screen.getByRole('dialog', { name: 'القائمة الرئيسية' })
    expect(drawer.contains(document.activeElement)).toBe(true)
    expect(document.body.style.overflow).toBe('hidden')

    fireEvent.keyDown(window, { key: 'Escape' })

    expect(screen.queryByRole('dialog', { name: 'القائمة الرئيسية' })).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
    expect(document.body.style.overflow).toBe('scroll')
    document.body.style.overflow = previousOverflow
  })

  it('wraps Tab and Shift+Tab at the visible drawer boundaries', () => {
    render(<FocusManagementHarness />)
    const trigger = screen.getByRole('button', { name: 'فتح القائمة' })
    trigger.focus()
    fireEvent.click(trigger)

    const drawer = screen.getByRole('dialog', { name: 'القائمة الرئيسية' })
    const focusable = getMenuDrawerFocusableElements(drawer)
    const first = focusable[0]
    const last = focusable[focusable.length - 1]

    expect(first).toBeTruthy()
    expect(last).toBeTruthy()
    expect(first).toHaveFocus()
    expect(focusable.some((element) => element.tagName === 'SUMMARY')).toBe(true)

    last?.focus()
    fireEvent.keyDown(window, { key: 'Tab' })
    expect(first).toHaveFocus()

    first?.focus()
    fireEvent.keyDown(window, { key: 'Tab', shiftKey: true })
    expect(last).toHaveFocus()
  })

  it('includes disclosure summaries but excludes hidden and disabled descendants', () => {
    const fixture = document.createElement('aside')
    fixture.innerHTML = [
      '<a href="/first">الرابط الأول</a>',
      '<a href="/skip" tabindex="-1">رابط غير قابل للتركيز</a>',
      '<details><summary>مجموعة مغلقة</summary><a href="/closed">رابط مخفي</a></details>',
      '<details open><summary>مجموعة مفتوحة</summary><a href="/visible">رابط ظاهر</a></details>',
      '<div hidden><button type="button">زر مخفي</button></div>',
      '<div style="display: none"><a href="/css-hidden">رابط مخفي بالتصميم</a></div>',
      '<button type="button" disabled>زر معطل</button>',
      '<button type="button" aria-disabled="true">زر غير متاح</button>',
      '<input type="hidden" value="secret" />',
    ].join('')
    document.body.append(fixture)

    try {
      const labels = getMenuDrawerFocusableElements(fixture).map((element) =>
        element.textContent?.trim(),
      )
      expect(labels).toEqual([
        'الرابط الأول',
        'مجموعة مغلقة',
        'مجموعة مفتوحة',
        'رابط ظاهر',
      ])
    } finally {
      fixture.remove()
    }
  })
})
