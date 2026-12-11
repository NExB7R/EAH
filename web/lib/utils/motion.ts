const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

/**
 * Resolve imperative scroll behavior from the user's motion preference.
 * If the browser cannot report that preference, fall back to an instant scroll.
 */
export function getPreferredScrollBehavior(): ScrollBehavior {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'auto'
  }

  try {
    return window.matchMedia(REDUCED_MOTION_QUERY).matches ? 'auto' : 'smooth'
  } catch {
    return 'auto'
  }
}
