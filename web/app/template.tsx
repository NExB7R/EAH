import type { ReactNode } from 'react'

/**
 * Route-level motion is CSS-only: no observers, timers, or client-side listeners.
 * Keeping this as a template lets the page root re-enter on App Router navigation.
 */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="eah-route-motion">{children}</div>
}
