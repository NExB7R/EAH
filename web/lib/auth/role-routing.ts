export type Role = 'guest' | 'customer' | 'merchant' | 'super_admin'

function isExactRouteOrChild(pathname: string, route: string): boolean {
  return pathname === route || pathname.startsWith(`${route}/`)
}

/** Redirect users away from role-protected areas while allowing the shared account updates page. */
export function getRedirectForRole(role: Role, pathname: string): string | null {
  if (role === 'super_admin') {
    // The admin may use profile editing and the read-only release history.
    if (
      isExactRouteOrChild(pathname, '/account/edit') ||
      isExactRouteOrChild(pathname, '/account/updates')
    ) {
      return null
    }
    if (pathname.startsWith('/account') || pathname.startsWith('/merchant')) {
      return '/admin'
    }
    return null
  }

  if (role === 'customer' || role === 'guest') {
    if (pathname.startsWith('/merchant') && !pathname.startsWith('/merchant/apply')) {
      return '/merchant/apply'
    }
  }

  return null
}
