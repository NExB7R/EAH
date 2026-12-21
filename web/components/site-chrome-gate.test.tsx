import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import SiteChromeGate from './site-chrome-gate'

const navigationState = vi.hoisted(() => ({ pathname: '/' }))

vi.mock('next/navigation', () => ({
  usePathname: () => navigationState.pathname,
}))

describe('SiteChromeGate', () => {
  beforeEach(() => {
    navigationState.pathname = '/'
  })

  it('hides mobile dock on authentication and business-detail routes', () => {
    const { rerender } = render(
      <SiteChromeGate scope="mobile">
        <span>mobile navigation</span>
      </SiteChromeGate>,
    )

    expect(screen.getByText('mobile navigation')).toBeInTheDocument()

    navigationState.pathname = '/auth/sign-in'
    rerender(
      <SiteChromeGate scope="mobile">
        <span>mobile navigation</span>
      </SiteChromeGate>,
    )
    expect(screen.queryByText('mobile navigation')).not.toBeInTheDocument()

    navigationState.pathname = '/businesses/local-activity'
    rerender(
      <SiteChromeGate scope="mobile">
        <span>mobile navigation</span>
      </SiteChromeGate>,
    )
    expect(screen.queryByText('mobile navigation')).not.toBeInTheDocument()
  })

  it('keeps role-aware navigation available in admin and seller workspaces', () => {
    const { rerender } = render(
      <SiteChromeGate scope="mobile">
        <span>role navigation</span>
      </SiteChromeGate>,
    )

    navigationState.pathname = '/admin/businesses'
    rerender(
      <SiteChromeGate scope="mobile">
        <span>role navigation</span>
      </SiteChromeGate>,
    )
    expect(screen.getByText('role navigation')).toBeInTheDocument()

    navigationState.pathname = '/merchant/orders'
    rerender(
      <SiteChromeGate scope="mobile">
        <span>role navigation</span>
      </SiteChromeGate>,
    )
    expect(screen.getByText('role navigation')).toBeInTheDocument()
  })

  it('hides the footer only for authentication routes, not business details', () => {
    const { rerender } = render(
      <SiteChromeGate>
        <span>site footer</span>
      </SiteChromeGate>,
    )

    expect(screen.getByText('site footer')).toBeInTheDocument()

    navigationState.pathname = '/businesses/local-activity'
    rerender(
      <SiteChromeGate>
        <span>site footer</span>
      </SiteChromeGate>,
    )
    expect(screen.getByText('site footer')).toBeInTheDocument()

    navigationState.pathname = '/auth/callback'
    rerender(
      <SiteChromeGate>
        <span>site footer</span>
      </SiteChromeGate>,
    )
    expect(screen.queryByText('site footer')).not.toBeInTheDocument()
  })

  it('uses exact route boundaries and does not hide similarly named routes', () => {
    navigationState.pathname = '/businesses-extra'
    render(
      <SiteChromeGate scope="mobile">
        <span>not a business detail route</span>
      </SiteChromeGate>,
    )

    expect(screen.getByText('not a business detail route')).toBeInTheDocument()
  })
})
