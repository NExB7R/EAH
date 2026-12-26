'use client'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

const HIDDEN: Record<string, string[]> = {
  footer: ['/auth'],
  mobile: ['/auth', '/businesses'],
  siteFooter: ['/auth', '/admin'],
}

type Props = {
  children: ReactNode
  scope?: 'footer' | 'mobile' | 'siteFooter'
}

export default function SiteChromeGate({ children, scope = 'footer' }: Props) {
  const pathname = usePathname()
  const hidden = (HIDDEN[scope] ?? []).some((p) => pathname === p || pathname.startsWith(`${p}/`))
  if (hidden) return null
  return <>{children}</>
}
