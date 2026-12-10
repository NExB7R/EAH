'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import {
  CompassIcon,
  FileTextIcon,
  GiftIcon,
  HomeIcon,
  LayoutDashboardIcon,
  MapPinIcon,
  MenuIcon,
  StoreIcon,
  TagIcon,
} from './icons'
import type { UserSession } from '@/lib/data/user'
import styles from './mobile-app-navigation.module.css'

type Props = {
  session: UserSession | null
}

const PUBLIC_ITEMS = [
  { href: '/', label: 'الرئيسية', Icon: HomeIcon },
  { href: '/explore', label: 'اكتشف', Icon: CompassIcon },
  { href: '/nearby', label: 'قريب منك', Icon: MapPinIcon },
  { href: '/offers', label: 'العروض', Icon: GiftIcon },
]

const SELLER_ITEMS = [
  { href: '/merchant', label: 'مساحتي', Icon: LayoutDashboardIcon },
  { href: '/merchant/business', label: 'النشاط', Icon: StoreIcon },
  { href: '/merchant/orders', label: 'الطلبات', Icon: FileTextIcon },
  { href: '/merchant/ads', label: 'الإعلانات', Icon: TagIcon },
]

const ADMIN_ITEMS = [
  { href: '/admin', label: 'لوحة التحكم', Icon: LayoutDashboardIcon },
  { href: '/admin/businesses', label: 'الأنشطة', Icon: StoreIcon },
  { href: '/admin/orders', label: 'الطلبات', Icon: FileTextIcon },
  { href: '/admin/ads', label: 'الإعلانات', Icon: TagIcon },
]

export default function MobileAppNavigation({ session }: Props) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [menuExpanded, setMenuExpanded] = useState(false)

  useEffect(() => {
    const syncMenuState = (event: Event) => {
      const detail = (event as CustomEvent<{ open?: boolean }>).detail
      setMenuExpanded(detail?.open === true)
    }

    window.addEventListener('eah:menu-state', syncMenuState)
    return () => window.removeEventListener('eah:menu-state', syncMenuState)
  }, [])
  const isAdminWorkspace = session?.role === 'super_admin' && pathname.startsWith('/admin')
  const isSellerWorkspace =
    session?.role === 'merchant' &&
    pathname.startsWith('/merchant') &&
    !pathname.startsWith('/merchant/apply')
  const isQaPreview =
    session?.role === 'super_admin' && searchParams.get('qaPreview') === '1' && !isAdminWorkspace

  const destinations = isAdminWorkspace
    ? ADMIN_ITEMS
    : isSellerWorkspace
      ? SELLER_ITEMS
      : PUBLIC_ITEMS
  const items = destinations.map((item) => ({
    ...item,
    href: isQaPreview ? `${item.href}?qaPreview=1` : item.href,
  }))

  const activeHref = items
    .map(({ href }) => href.split('?')[0] ?? href)
    .filter((href) => {
      if (href === '/' || href === '/admin' || href === '/merchant') {
        return pathname === href
      }
      return pathname === href || pathname.startsWith(`${href}/`)
    })
    .sort((a, b) => b.length - a.length)[0] ?? null

  const navigationLabel = isAdminWorkspace
    ? 'تنقل الأدمن السريع'
    : isSellerWorkspace
      ? 'تنقل البايع السريع'
      : 'التنقل السريع'

  return (
    <>
      <nav className={styles.nav} aria-label={navigationLabel}>
        {items.map(({ href, label, Icon }) => {
          const destination = href.split('?')[0] ?? href
          const active = destination === activeHref

          return (
            <Link
              key={href}
              href={href}
              className={`${styles.item} ${active ? styles.active : ''}`}
              aria-current={active ? 'page' : undefined}
            >
              <span className={styles.iconWrap} aria-hidden="true">
                <Icon size={21} />
              </span>
              <span className={styles.label}>{label}</span>
            </Link>
          )
        })}

        <button
          type="button"
          className={`${styles.item} ${styles.moreItem} ${activeHref ? '' : styles.moreContext}`}
          onClick={() => window.dispatchEvent(new CustomEvent('eah:open-menu'))}
          aria-label="فتح القائمة الرئيسية"
          aria-haspopup="dialog"
          aria-controls={menuExpanded ? 'eah-menu-drawer' : undefined}
          aria-expanded={menuExpanded}
        >
          <span className={styles.iconWrap} aria-hidden="true">
            <MenuIcon size={21} />
          </span>
          <span className={styles.label}>المزيد</span>
        </button>
      </nav>
      <div className={styles.bottomSpacer} aria-hidden="true" />
    </>
  )
}