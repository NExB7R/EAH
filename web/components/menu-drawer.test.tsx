import { useState, type AnchorHTMLAttributes } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import MenuDrawer, { getMenuDrawerFocusableElements } from './menu-drawer'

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

describe('MenuDrawer test data', () => {
  it('does not offer test-data shortcuts to the admin', () => {
    render(
      <MenuDrawer
        open
        onClose={vi.fn()}
        session={{ role: 'super_admin' } as never}
        contactLinks={{
          enabled: false,
          supportWhatsappUrl: null,
          whatsappChannelUrl: null,
          facebookUrl: null,
        }}
      />,
    )

    expect(screen.queryByText('معاينة البيانات التجريبية')).not.toBeInTheDocument()
    expect(document.querySelector('a[href*="qaPreview"]')).toBeNull()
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
      expect(labels).toEqual(['الرابط الأول', 'مجموعة مغلقة', 'مجموعة مفتوحة', 'رابط ظاهر'])
    } finally {
      fixture.remove()
    }
  })
})
