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


const AUTH_REDIRECT_BASE = 'https://eah.invalid'

/**
 * Accept only same-origin relative destinations after authentication.
 * Reject protocol-relative/absolute URLs, encoded path separators, backslashes,
 * control characters and auth routes that could create a redirect loop.
 */
export function getSafePostAuthRedirect(value: unknown): string {
  if (
    typeof value !== 'string' ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    value.includes('\\\\') ||
    /[\\u0000-\\u001f\\u007f]/.test(value)
  ) {
    return '/'
  }

  try {
    const target = new URL(value, AUTH_REDIRECT_BASE)
    if (target.origin !== AUTH_REDIRECT_BASE) return '/'

    let decodedPathname: string
    try {
      decodedPathname = decodeURIComponent(target.pathname)
    } catch {
      return '/'
    }

    if (
      decodedPathname.startsWith('//') ||
      decodedPathname.includes('\\\\') ||
      /[\\u0000-\\u001f\\u007f]/.test(decodedPathname) ||
      /^\\/auth(?:\\/|$)/i.test(decodedPathname)
    ) {
      return '/'
    }

    return `${target.pathname}${target.search}${target.hash}`
  } catch {
    return '/'
  }
}
