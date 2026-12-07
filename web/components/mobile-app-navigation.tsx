'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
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

  const accountItem = session?.role === 'super_admin'
    ? { href: '/admin', label: 'الأدمن', Icon: LayoutDashboardIcon }
    : session?.role === 'merchant'
      ? { href: '/merchant', label: 'البايع', Icon: StoreIcon }
      : session
        ? { href: '/account', label: 'حسابي', Icon: UserIcon }
        : { href: '/auth', label: 'دخول', Icon: UserIcon }

  const items = [
    { href: '/', label: 'الرئيسية', Icon: TargetIcon },
    { href: '/explore', label: 'اكتشف', Icon: SearchIcon },
    { href: '/nearby', label: 'قريب منك', Icon: MapPinIcon },
    { href: '/offers', label: 'العروض', Icon: GiftIcon },
    accountItem,
  ]

  return (
    <>
      <nav className={styles.nav} aria-label="التنقل السريع">
        {items.map(({ href, label, Icon }) => {
          const active = href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)

          return (
            <Link
              key={href}
              href={href}
              className={`${styles.item} ${active ? styles.active : ''}`}
              aria-label={label}
              aria-current={active ? 'page' : undefined}
            >
              <span className={styles.iconWrap} aria-hidden="true">
                <Icon size={19} />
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
