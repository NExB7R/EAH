'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import {
  GiftIcon,
  LayoutDashboardIcon,
  MapPinIcon,
  SearchIcon,
  StoreIcon,
  TargetIcon,
  UserIcon,
} from './icons'
import type { UserSession } from '@/lib/data/user'
import styles from './mobile-app-navigation.module.css'

type Props = {
  session: UserSession | null
}

export default function MobileAppNavigation({ session }: Props) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const isQaPreview = session?.role === 'super_admin' && searchParams.get('qaPreview') === '1'

  const accountItem = session?.role === 'super_admin'
    ? { href: '/admin', label: 'الأدمن', Icon: LayoutDashboardIcon }
    : session?.role === 'merchant'
      ? { href: '/merchant', label: 'البايع', Icon: StoreIcon }
      : session
        ? { href: '/account', label: 'حسابي', Icon: UserIcon }
        : { href: '/auth', label: 'دخول', Icon: UserIcon }

  const primaryItems = [
    { href: '/', label: 'الرئيسية', Icon: TargetIcon },
    { href: '/explore', label: 'اكتشف', Icon: SearchIcon },
    { href: '/nearby', label: 'قريب منك', Icon: MapPinIcon },
    { href: '/offers', label: 'العروض', Icon: GiftIcon },
  ]

  const items = [
    ...primaryItems.map((item) => ({
      ...item,
      href: isQaPreview ? `${item.href === '/' ? '/' : item.href}?qaPreview=1` : item.href,
    })),
    accountItem,
  ]

  return (
    <>
      <nav className={styles.nav} aria-label="التنقل السريع">
        {items.map(({ href, label, Icon }) => {
          const destination = href.split('?')[0]
          const active =
            destination === '/'
              ? pathname === '/'
              : pathname === destination || pathname.startsWith(`${destination}/`)

          return (
            <Link
              key={href}
              href={href}
              className={`${styles.item} ${active ? styles.active : ''}`}
              aria-label={label}
              aria-current={active ? 'page' : undefined}
            >
              <span className={styles.iconWrap} aria-hidden="true">
                <Icon size={20} />
              </span>
              <span className={styles.label}>{label}</span>
            </Link>
          )
        })}
      </nav>
      <div className={styles.bottomSpacer} aria-hidden="true" />
    </>
  )
}
