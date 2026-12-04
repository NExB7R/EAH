'use client'

import { Analytics as VercelAnalytics, type BeforeSendEvent } from '@vercel/analytics/next'

const PRIVATE_PATH_PREFIXES = [
  '/admin',
  '/merchant',
  '/account',
  '/auth',
  '/notifications',
  '/offline',
  '/api',
] as const

function beforeSend(event: BeforeSendEvent): BeforeSendEvent | null {
  try {
    const url = new URL(event.url)
    const pathname = url.pathname

    if (
      PRIVATE_PATH_PREFIXES.some(
        (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
      )
    ) {
      return null
    }

    // Query strings can contain search terms, redirect targets or identifiers.
    // Keep only the origin and path for public aggregate page-view analytics.
    url.search = ''
    url.hash = ''
    return { ...event, url: url.toString() }
  } catch {
    // Invalid event URLs are not sent.
    return null
  }
}

export default function Analytics() {
  return <VercelAnalytics beforeSend={beforeSend} />
}
