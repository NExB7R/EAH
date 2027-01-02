'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import {
  HomeIcon,
  CompassIcon,
  StarIcon,
  TagIcon,
  TrendingUpIcon,
  SparklesIcon,
  BellIcon,
  BroadcastIcon,
  InfoIcon,
  LogoutIcon,
  CloseIcon,
  BadgeCheckIcon,
  ArrowLeftIcon,
  ExternalLinkIcon,
  FacebookIcon,
  WhatsAppIcon,
  GlobeIcon,
  ShieldIcon,
  FileTextIcon,
  CookieIcon,
  TargetIcon,
  LayoutDashboardIcon,
  ShieldCheckIcon,
  CrownGoldIcon,
  LocationIcon,
  MapPinIcon,
  QrCodeIcon,
  SettingsIcon,
  StoreIcon,
  UserIcon,
  LockIcon,
  ShareIcon,
  GiftIcon,
  HelpCircleIcon,
} from './icons'
import Avatar from './avatar'
import Logo from './logo'
import GlobalShareAction from './global-share-action'
import type { UserSession } from '@/lib/data/user'
import type { PublicContactLinks } from '@/lib/data/site-settings'
import { getTrustTierMeta } from '@/lib/trust'
import styles from './menu-drawer.module.css'

type Props = {
  open: boolean
  onClose: () => void
  session: UserSession | null
  contactLinks: PublicContactLinks
  siteUrl?: string
  qaPreviewAvailable?: boolean
}

const MENU_FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not(:disabled)',
  'input:not(:disabled):not([type="hidden"])',
  'select:not(:disabled)',
  'textarea:not(:disabled)',
  'summary',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

/**
 * Return the elements that participate in the drawer's actual keyboard tab order.
 * Include native disclosure summaries, but exclude controls hidden by closed
 * details, hidden/inert ancestors, CSS visibility, or disabled state.
 */
export function getMenuDrawerFocusableElements(drawer: HTMLElement | null): HTMLElement[] {
  if (!drawer) return []

  return Array.from(drawer.querySelectorAll<HTMLElement>(MENU_FOCUSABLE_SELECTOR)).filter(
    (element) => {
      const explicitTabIndex = element.getAttribute('tabindex')
      if (
        element.matches(':disabled') ||
        (explicitTabIndex !== null && Number(explicitTabIndex) < 0) ||
        (element.tagName !== 'SUMMARY' && element.tabIndex < 0) ||
        element.getAttribute('aria-disabled') === 'true'
      ) {
        return false
      }

      if (element.tagName !== 'SUMMARY' && element.closest('details:not([open])')) {
        return false
      }

      let ancestor: HTMLElement | null = element
      while (ancestor) {
        if (
          ancestor.hidden ||
          ancestor.hasAttribute('inert') ||
          ancestor.getAttribute('aria-hidden') === 'true'
        ) {
          return false
        }

        const style = window.getComputedStyle(ancestor)
        if (
          style.display === 'none' ||
          style.visibility === 'hidden' ||
          style.visibility === 'collapse'
        ) {
          return false
        }

        if (ancestor === drawer) break
        ancestor = ancestor.parentElement
      }

      return true
    },
  )
}

type MenuItem = {
  href: string
  label: string
  Icon: React.ComponentType<{ size?: number; className?: string }>
  desktopOnly?: boolean
}

type PublicChannelLink = {
  key: string
  href: string
  label: string
  Icon: React.ComponentType<{ size?: number; className?: string }>
  external: boolean
}

// ─── Public (للجميع) ───
const PUBLIC_ITEMS: MenuItem[] = [
  { href: '/', label: 'الرئيسية', Icon: HomeIcon },
  { href: '/explore', label: 'اكتشف الأماكن والأنشطة', Icon: CompassIcon },
  { href: '/nearby', label: 'قريب منك', Icon: LocationIcon },
  { href: '/offers', label: 'العروض', Icon: TagIcon },
  { href: '/featured', label: 'EAH المميز', Icon: StarIcon },
  { href: '/trends', label: 'الترند', Icon: TrendingUpIcon },
  { href: '/new', label: 'بدايات جديدة', Icon: SparklesIcon },
  { href: '/suggest', label: 'ترشيحات لك', Icon: TargetIcon },
  { href: '/find', label: 'ابحث برقم', Icon: UserIcon },
]

// ─── روابط الحساب المشتركة (المستخدم وصاحب النشاط) ───
const ACCOUNT_ITEMS: MenuItem[] = [
  { href: '/account', label: 'نظرة عامة', Icon: LayoutDashboardIcon },
  { href: '/account/edit', label: 'بياناتي الشخصية', Icon: UserIcon },
  { href: '/account/security', label: 'الأمان', Icon: LockIcon },
  { href: '/account/verify', label: 'توثيق الحساب', Icon: ShieldCheckIcon },
  { href: '/account/orders', label: 'الطلبات', Icon: FileTextIcon },
  { href: '/account/favorites', label: 'المفضلات', Icon: StarIcon },
  { href: '/account/following', label: 'المتابعات', Icon: StoreIcon },
  { href: '/account/notifications', label: 'الإشعارات', Icon: BellIcon },
  { href: '/account/points', label: 'النقاط', Icon: GiftIcon },
  { href: '/account/loyalty', label: 'الولاء', Icon: CrownGoldIcon },
  { href: '/account/badges', label: 'الشارات', Icon: SparklesIcon },
  { href: '/account/referral', label: 'دعوة أصدقاء', Icon: ShareIcon },
]

// ─── مساحة عمل صاحب النشاط: تطابق الروابط قائمة مساحة العمل ───
const SELLER_SECTION: MenuItem[] = [
  { href: '/merchant', label: 'نظرة عامة', Icon: LayoutDashboardIcon, desktopOnly: true },
  { href: '/merchant/business', label: 'بيانات النشاط', Icon: StoreIcon },
  { href: '/merchant/branches', label: 'الفروع', Icon: MapPinIcon },
  { href: '/merchant/orders', label: 'الطلبات', Icon: FileTextIcon },
  { href: '/merchant/orders/settings', label: 'إعدادات الطلبات', Icon: SettingsIcon },
  { href: '/merchant/offers', label: 'العروض', Icon: GiftIcon },
  { href: '/merchant/ads', label: 'الإعلانات', Icon: TagIcon },
  { href: '/merchant/qr', label: 'رمز الاستجابة السريعة للنشاط', Icon: QrCodeIcon },
  { href: '/merchant/insights', label: 'المساعد الذكي', Icon: SparklesIcon },
  { href: '/merchant/trust', label: 'مؤشرات الثقة', Icon: ShieldCheckIcon },
  { href: '/merchant/subscription', label: 'الباقة والاشتراك', Icon: CrownGoldIcon },
  { href: '/merchant/settings', label: 'إعدادات النشاط', Icon: SettingsIcon },
  { href: '/account/notifications', label: 'الإشعارات', Icon: BellIcon },
]

// ─── بداية صاحب النشاط (للزائر أو المستخدم الذي ليس لديه نشاط) ───
const SELLER_ONBOARDING_ITEMS: MenuItem[] = [
  { href: '/merchant/apply', label: 'سجّل نشاطك', Icon: StoreIcon },
  { href: '/pricing', label: 'الباقات', Icon: GiftIcon },
  { href: '/advertise', label: 'أعلن معانا', Icon: TrendingUpIcon },
]

// ─── Admin ───
const ADMIN_ITEMS: MenuItem[] = [
  { href: '/admin', label: 'لوحة التحكم', Icon: LayoutDashboardIcon, desktopOnly: true },
  { href: '/admin/analytics', label: 'التحليلات', Icon: TrendingUpIcon },
  { href: '/admin/health', label: 'صحة النظام', Icon: ShieldCheckIcon },
  { href: '/admin/studio', label: 'الاستوديو', Icon: SparklesIcon },
  { href: '/admin/businesses', label: 'كل الأنشطة', Icon: StoreIcon },
  { href: '/admin/businesses/new', label: 'إضافة نشاط', Icon: StoreIcon },
  { href: '/admin/featured', label: 'الأنشطة المميزة', Icon: CrownGoldIcon },
  { href: '/admin/business-types', label: 'أنواع الأنشطة', Icon: SparklesIcon },
  { href: '/admin/insights', label: 'تقارير الأنشطة', Icon: FileTextIcon },
  { href: '/admin/users', label: 'المستخدمون', Icon: UserIcon },
  { href: '/admin/orders', label: 'إدارة الطلبات', Icon: FileTextIcon },
  { href: '/admin/subscriptions', label: 'الاشتراكات', Icon: CrownGoldIcon },
  { href: '/admin/ads', label: 'الإعلانات والحملات', Icon: TagIcon },
  { href: '/admin/announcements', label: 'إعلانات المنصة', Icon: BroadcastIcon },
  { href: '/admin/moderation', label: 'مراجعة التقييمات', Icon: ShieldCheckIcon },
  { href: '/admin/reports', label: 'البلاغات والتقارير', Icon: FileTextIcon },
  { href: '/admin/fraud', label: 'كشف الاحتيال', Icon: ShieldIcon },
  { href: '/admin/audit', label: 'سجل التدقيق', Icon: FileTextIcon },
  { href: '/admin/notifications', label: 'الإشعارات', Icon: BellIcon },
  { href: '/admin/settings', label: 'إعدادات المنصة', Icon: SettingsIcon },
  { href: '/admin/profile', label: 'الملف الشخصي للإدارة', Icon: UserIcon },
]

const ADMIN_QA_PREVIEW_ITEMS: MenuItem[] = [
  { href: '/?qaPreview=1', label: 'الرئيسية — بيانات الاختبار', Icon: HomeIcon },
  { href: '/explore?qaPreview=1', label: 'اكتشف — بيانات الاختبار', Icon: CompassIcon },
  { href: '/offers?qaPreview=1', label: 'العروض التجريبية', Icon: TagIcon },
  { href: '/new?qaPreview=1', label: 'الأنشطة الجديدة التجريبية', Icon: SparklesIcon },
  { href: '/nearby?qaPreview=1', label: 'قريب منك — تجريبي', Icon: LocationIcon },
  { href: '/trends?qaPreview=1', label: 'الترند — تجريبي', Icon: TrendingUpIcon },
  { href: '/featured?qaPreview=1', label: 'المميز — تجريبي', Icon: CrownGoldIcon },
]

const ADMIN_SEASONAL_PREVIEW_ITEMS: MenuItem[] = [
  { href: '/?campaignPreview=ramadan-2027', label: 'رمضان 1448', Icon: SparklesIcon },
  { href: '/?campaignPreview=eid-fitr-2027', label: 'عيد الفطر 1448', Icon: GiftIcon },
]

const BOTTOM_ITEMS: MenuItem[] = [
  { href: '/about', label: 'مين إحنا', Icon: InfoIcon },
  { href: '/trust', label: 'معايير الثقة والتوثيق', Icon: ShieldCheckIcon },
  { href: '/faq', label: 'الأسئلة الشائعة', Icon: HelpCircleIcon },
  { href: '/help', label: 'مركز المساعدة', Icon: HelpCircleIcon },
  { href: '/contact', label: 'تواصل معانا', Icon: WhatsAppIcon },
  { href: '/support-palestine', label: 'فلسطين في القلب', Icon: LocationIcon },
]

const LEGAL_ITEMS: MenuItem[] = [
  { href: '/terms', label: 'الشروط والأحكام', Icon: FileTextIcon },
  { href: '/privacy', label: 'سياسة الخصوصية', Icon: ShieldIcon },
  { href: '/cookies', label: 'ملفات الكوكيز', Icon: CookieIcon },
]

const ALL_MENU_ITEMS: MenuItem[] = [
  ...PUBLIC_ITEMS,
  ...ACCOUNT_ITEMS,
  ...SELLER_SECTION,
  ...SELLER_ONBOARDING_ITEMS,
  ...ADMIN_ITEMS,
  ...ADMIN_QA_PREVIEW_ITEMS,
  ...ADMIN_SEASONAL_PREVIEW_ITEMS,
  ...BOTTOM_ITEMS,
  ...LEGAL_ITEMS,
]

function getActiveMenuHref(
  pathname: string,
  searchParams: { get: (key: string) => string | null; has: (key: string) => boolean },
): string | null {
  const matching = ALL_MENU_ITEMS.filter(({ href }) => {
    const [baseHref = href, queryString] = href.split('?')
    const pathMatches =
      baseHref === '/'
        ? pathname === '/'
        : pathname === baseHref || pathname.startsWith(`${baseHref}/`)
    if (!pathMatches) return false

    if (queryString) {
      const expected = new URLSearchParams(queryString)
      return [...expected.entries()].every(([key, value]) => searchParams.get(key) === value)
    }

    // The default moderation/notifications pages represent the unfiltered first tab.
    if (baseHref === '/admin/moderation' || baseHref === '/admin/notifications') {
      return !searchParams.has('tab')
    }

    return true
  }).sort((a, b) => {
    const aPath = a.href.split('?')[0] ?? a.href
    const bPath = b.href.split('?')[0] ?? b.href
    return (
      bPath.length - aPath.length || Number(b.href.includes('?')) - Number(a.href.includes('?'))
    )
  })

  return matching[0]?.href ?? null
}

const MOBILE_PRIMARY_HREFS = ['/', '/explore', '/nearby', '/offers'] as const
const PUBLIC_CORE_ITEMS = PUBLIC_ITEMS.filter(({ href }) =>
  MOBILE_PRIMARY_HREFS.includes(href as (typeof MOBILE_PRIMARY_HREFS)[number]),
)
const PUBLIC_MORE_ITEMS = PUBLIC_ITEMS.filter(
  ({ href }) => !MOBILE_PRIMARY_HREFS.includes(href as (typeof MOBILE_PRIMARY_HREFS)[number]),
)

type MenuGroupDefinition = {
  key: string
  label: string
  Icon: MenuItem['Icon']
  items: MenuItem[]
}

const ACCOUNT_GROUPS: MenuGroupDefinition[] = [
  {
    key: 'account',
    label: 'بياناتي وأماني',
    Icon: UserIcon,
    items: ACCOUNT_ITEMS.filter(({ href }) =>
      ['/account/edit', '/account/security', '/account/verify'].includes(href),
    ),
  },
  {
    key: 'activity',
    label: 'طلباتي وتفاعلي',
    Icon: CompassIcon,
    items: ACCOUNT_ITEMS.filter(({ href }) =>
      [
        '/account/orders',
        '/account/favorites',
        '/account/following',
        '/account/notifications',
      ].includes(href),
    ),
  },
  {
    key: 'rewards',
    label: 'نقاطي ومكافآتي',
    Icon: GiftIcon,
    items: ACCOUNT_ITEMS.filter(({ href }) =>
      ['/account/points', '/account/loyalty', '/account/badges', '/account/referral'].includes(
        href,
      ),
    ),
  },
]

const SELLER_GROUPS: MenuGroupDefinition[] = [
  {
    key: 'business',
    label: 'إدارة النشاط',
    Icon: StoreIcon,
    items: SELLER_SECTION.filter(({ href }) =>
      [
        '/merchant',
        '/merchant/business',
        '/merchant/branches',
        '/merchant/settings',
        '/merchant/orders/settings',
      ].includes(href),
    ),
  },
  {
    key: 'operations',
    label: 'الطلبات والتسويق',
    Icon: TagIcon,
    items: SELLER_SECTION.filter(({ href }) =>
      ['/merchant/orders', '/merchant/offers', '/merchant/ads', '/merchant/qr'].includes(href),
    ),
  },
  {
    key: 'growth',
    label: 'النمو والاشتراك',
    Icon: TrendingUpIcon,
    items: SELLER_SECTION.filter(({ href }) =>
      [
        '/merchant/insights',
        '/merchant/trust',
        '/merchant/subscription',
        '/account/notifications',
      ].includes(href),
    ),
  },
]

const ADMIN_GROUPS: MenuGroupDefinition[] = [
  {
    key: 'overview',
    label: 'نظرة عامة وصحة المنصة',
    Icon: LayoutDashboardIcon,
    items: ADMIN_ITEMS.filter(({ href }) =>
      ['/admin', '/admin/analytics', '/admin/health', '/admin/studio'].includes(href),
    ),
  },
  {
    key: 'activities',
    label: 'الأنشطة والتصنيفات',
    Icon: StoreIcon,
    items: ADMIN_ITEMS.filter(({ href }) =>
      [
        '/admin/businesses',
        '/admin/businesses/new',
        '/admin/featured',
        '/admin/business-types',
        '/admin/insights',
      ].includes(href),
    ),
  },
  {
    key: 'accounts',
    label: 'المستخدمون والاشتراكات',
    Icon: UserIcon,
    items: ADMIN_ITEMS.filter(({ href }) =>
      ['/admin/users', '/admin/subscriptions'].includes(href),
    ),
  },
  {
    key: 'operations',
    label: 'الطلبات والإشعارات',
    Icon: FileTextIcon,
    items: ADMIN_ITEMS.filter(({ href }) =>
      ['/admin/orders', '/admin/notifications'].includes(href),
    ),
  },
  {
    key: 'marketing',
    label: 'الإعلانات والحملات',
    Icon: TagIcon,
    items: ADMIN_ITEMS.filter(({ href }) => ['/admin/ads', '/admin/announcements'].includes(href)),
  },
  {
    key: 'trust',
    label: 'الثقة والأمان والبلاغات',
    Icon: ShieldCheckIcon,
    items: ADMIN_ITEMS.filter(({ href }) =>
      ['/admin/moderation', '/admin/reports', '/admin/fraud', '/admin/audit'].includes(href),
    ),
  },
  {
    key: 'settings',
    label: 'إعدادات الإدارة',
    Icon: SettingsIcon,
    items: ADMIN_ITEMS.filter(({ href }) => ['/admin/settings', '/admin/profile'].includes(href)),
  },
]

function MenuGroup({
  label,
  Icon,
  items,
  activeHref,
  onClose,
}: {
  label: string
  Icon: MenuItem['Icon']
  items: MenuItem[]
  activeHref: string | null
  onClose: () => void
}) {
  if (items.length === 0) return null

  const hasActiveItem = items.some(({ href }) => href === activeHref)

  return (
    <details className={styles.menuGroup} open={hasActiveItem}>
      <summary className={styles.menuGroupSummary}>
        <span className={styles.menuGroupIcon}>
          <Icon size={16} />
        </span>
        <span className={styles.menuGroupLabel}>{label}</span>
        <span className={styles.menuGroupCount}>{items.length}</span>
        <span className={styles.menuGroupChevron} aria-hidden="true">
          <ArrowLeftIcon size={14} />
        </span>
      </summary>
      <ul className={styles.groupList}>
        {items.map(({ href, label: itemLabel, Icon: ItemIcon, desktopOnly }) => (
          <li key={href}>
            <Link
              href={href}
              className={`${styles.groupItem} ${desktopOnly ? styles.desktopOnlyMenuItem : ''}`}
              aria-current={activeHref === href ? 'page' : undefined}
              onClick={onClose}
            >
              <span className={styles.itemIcon}>
                <ItemIcon size={18} />
              </span>
              <span>{itemLabel}</span>
            </Link>
          </li>
        ))}
      </ul>
    </details>
  )
}

export default function MenuDrawer({
  open,
  onClose,
  session,
  contactLinks,
  siteUrl,
  qaPreviewAvailable = false,
}: Props) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const activeHref = getActiveMenuHref(pathname, searchParams)
  const router = useRouter()
  const [logoutPending, setLogoutPending] = useState(false)
  const [logoutError, setLogoutError] = useState<string | null>(null)

  const publicChannelLinks: PublicChannelLink[] = [
    {
      key: 'facebook',
      label: 'فيسبوك',
      href: contactLinks.facebookUrl ?? '',
      Icon: FacebookIcon,
      external: true,
    },
    {
      key: 'instagram',
      label: 'إنستجرام',
      href: contactLinks.instagramUrl ?? '',
      Icon: GlobeIcon,
      external: true,
    },
    {
      key: 'telegram',
      label: 'تيليجرام',
      href: contactLinks.telegramUrl ?? '',
      Icon: BroadcastIcon,
      external: true,
    },
    {
      key: 'tiktok',
      label: 'تيك توك',
      href: contactLinks.tiktokUrl ?? '',
      Icon: GlobeIcon,
      external: true,
    },
    {
      key: 'whatsapp-channel',
      label: 'قناة واتساب',
      href: contactLinks.whatsappChannelUrl ?? '',
      Icon: WhatsAppIcon,
      external: true,
    },
    {
      key: 'support-whatsapp',
      label: 'تواصل مع الدعم',
      href: contactLinks.supportWhatsappUrl ?? '',
      Icon: WhatsAppIcon,
      external: true,
    },
  ].filter(({ href }) => href.length > 0)

  const drawerRef = useRef<HTMLElement>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    onCloseRef.current()
  }, [pathname])

  useEffect(() => {
    if (!open) return

    const previouslyFocusedElement =
      document.activeElement instanceof HTMLElement && document.activeElement !== document.body
        ? document.activeElement
        : null
    const drawer = drawerRef.current
    const previousBodyOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const getFocusableElements = () => getMenuDrawerFocusableElements(drawer)

    getFocusableElements()[0]?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseRef.current()
        return
      }

      if (event.key !== 'Tab') return

      const focusableElements = getFocusableElements()
      const firstElement = focusableElements[0]
      const lastElement = focusableElements[focusableElements.length - 1]

      if (!firstElement || !lastElement) {
        event.preventDefault()
        drawer?.focus()
        return
      }

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault()
        lastElement.focus()
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault()
        firstElement.focus()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousBodyOverflow
      previouslyFocusedElement?.focus()
    }
  }, [open])

  const isLoggedIn = !!session
  const isAdmin = session?.role === 'super_admin'
  const isSeller = session?.role === 'merchant'
  const hasSellerWorkspace = isSeller && session?.hasBusiness === true
  const canStartSellerOnboarding =
    isLoggedIn && !isAdmin && !hasSellerWorkspace && !session?.hasBusiness

  const handleLogout = async () => {
    if (logoutPending) return

    setLogoutPending(true)
    setLogoutError(null)

    try {
      const response = await fetch('/auth/logout', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        credentials: 'same-origin',
        cache: 'no-store',
      })
      const result = (await response.json().catch(() => null)) as { ok?: unknown } | null

      if (!response.ok || result?.ok !== true) {
        throw new Error('Sign-out was not confirmed')
      }

      onClose()
      router.replace('/')
      router.refresh()
    } catch {
      setLogoutError('تعذّر تسجيل الخروج. حسابك ما زال مفتوحًا؛ حاول مرة تانية.')
    } finally {
      setLogoutPending(false)
    }
  }

  if (!open) return null

  const appVersion = process.env.NEXT_PUBLIC_APP_VERSION ?? 'v2.1.0'

  return (
    <>
      <div className={styles.backdrop} onClick={onClose} aria-hidden />

      <aside
        id="eah-menu-drawer"
        ref={drawerRef}
        className={styles.drawer}
        role="dialog"
        aria-modal="true"
        aria-label="القائمة الرئيسية"
        tabIndex={-1}
      >
        <div className={styles.header}>
          <Link href="/" onClick={onClose} aria-label="EAH">
            <Logo size="xs" variant="compact" href={null} />
          </Link>
          <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="إغلاق">
            <CloseIcon size={20} />
          </button>
        </div>

        {session && (
          <Link
            href={isAdmin ? '/admin' : '/account'}
            className={styles.profileSection}
            aria-current={pathname === (isAdmin ? '/admin' : '/account') ? 'page' : undefined}
            onClick={onClose}
          >
            <Avatar
              displayName={session.displayName}
              avatarUrl={session.avatarUrl}
              role={session.role}
              isVerified={session.isVerified}
              isPaidMember={session.isPaidMember}
              size="lg"
            />
            <div className={styles.profileInfo}>
              <div className={styles.profileName}>
                <span>{session.displayName}</span>
                {session.isVerified && (
                  <span className={styles.verifiedIcon}>
                    <BadgeCheckIcon size={14} />
                  </span>
                )}
              </div>
              <span className={styles.profileRole}>
                {isAdmin ? 'الإدارة' : isSeller ? 'صاحب النشاط' : 'المستخدم'}
              </span>
              {!isAdmin && (
                <div className={styles.profileStats}>
                  <span>نقاط المشاركة {session.trustScore}</span>
                  <span className={styles.dot}>·</span>
                  <span>{getTrustTierMeta(session.trustScore).label}</span>
                </div>
              )}
            </div>
            <span className={styles.chevron}>
              <ArrowLeftIcon size={18} />
            </span>
          </Link>
        )}

        <nav className={styles.nav}>
          {/* الوجهة العامة — واحدة للزائر والمستخدم وصاحب النشاط والإدارة */}
          <div className={`${styles.sectionLabel} ${styles.desktopPrimarySectionLabel}`}>
            <CompassIcon size={14} />
            <span>الوجهات الرئيسية</span>
          </div>
          <ul className={`${styles.list} ${styles.desktopPrimaryNav}`}>
            {PUBLIC_CORE_ITEMS.map(({ href, label, Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  className={styles.item}
                  aria-current={activeHref === href ? 'page' : undefined}
                  onClick={onClose}
                >
                  <span className={styles.itemIcon}>
                    <Icon size={20} />
                  </span>
                  <span>{label}</span>
                </Link>
              </li>
            ))}
          </ul>
          <MenuGroup
            label="وجهات إضافية"
            Icon={SparklesIcon}
            items={PUBLIC_MORE_ITEMS}
            activeHref={activeHref}
            onClose={onClose}
          />

          {/* المستخدم وصاحب النشاط المسجلان */}
          {isLoggedIn && !isAdmin && (
            <>
              <div className={styles.divider} />
              <div className={styles.sectionLabel}>
                <LayoutDashboardIcon size={14} />
                <span>مساحتي</span>
              </div>
              {ACCOUNT_GROUPS.map((group) => (
                <MenuGroup
                  key={group.key}
                  label={group.label}
                  Icon={group.Icon}
                  items={
                    isSeller
                      ? group.items.filter(({ href }) => href !== '/account/notifications')
                      : group.items
                  }
                  activeHref={activeHref}
                  onClose={onClose}
                />
              ))}
            </>
          )}

          {/* صاحب النشاط الذي يدير نشاطًا منشورًا أو مرتبطًا بحسابه */}
          {hasSellerWorkspace && (
            <>
              <div className={styles.divider} />
              <div className={styles.sectionLabel}>
                <StoreIcon size={14} />
                <span>لوحة إدارة النشاط</span>
              </div>
              {SELLER_GROUPS.map((group) => (
                <MenuGroup
                  key={group.key}
                  label={group.label}
                  Icon={group.Icon}
                  items={group.items}
                  activeHref={activeHref}
                  onClose={onClose}
                />
              ))}
            </>
          )}

          {/* المستخدم المسجل الذي يريد بدء نشاط */}
          {canStartSellerOnboarding && (
            <>
              <div className={styles.divider} />
              <div className={styles.sectionLabel}>
                <StoreIcon size={14} />
                <span>لأصحاب الأنشطة</span>
              </div>
              <MenuGroup
                label="ابدأ نشاطك على EAH"
                Icon={StoreIcon}
                items={SELLER_ONBOARDING_ITEMS}
                activeHref={activeHref}
                onClose={onClose}
              />
            </>
          )}

          {/* الزائر — يكتشف أولًا ثم يجد مدخلًا واضحًا لتسجيل نشاطه */}
          {!isLoggedIn && (
            <>
              <div className={styles.divider} />
              <div className={styles.sectionLabel}>
                <StoreIcon size={14} />
                <span>لأصحاب الأنشطة</span>
              </div>
              <MenuGroup
                label="أضف نشاطك أو أعلن"
                Icon={TrendingUpIcon}
                items={SELLER_ONBOARDING_ITEMS}
                activeHref={activeHref}
                onClose={onClose}
              />
            </>
          )}

          {/* مساحة الإدارة منفصلة عن رحلة المستخدم وصاحب النشاط */}
          {isAdmin && (
            <>
              <div className={styles.divider} />
              <div className={styles.sectionLabel}>
                <ShieldCheckIcon size={14} />
                <span>إدارة المنصة — الإدارة</span>
              </div>
              {ADMIN_GROUPS.map((group) => (
                <MenuGroup
                  key={group.key}
                  label={group.label}
                  Icon={group.Icon}
                  items={group.items}
                  activeHref={activeHref}
                  onClose={onClose}
                />
              ))}

              <MenuGroup
                label="معاينة إصدارات رمضان والعيد"
                Icon={GiftIcon}
                items={ADMIN_SEASONAL_PREVIEW_ITEMS}
                activeHref={activeHref}
                onClose={onClose}
              />
            </>
          )}

          {(isAdmin || qaPreviewAvailable) && (
            <>
              <div className={styles.divider} />
              <MenuGroup
                label="معاينة البيانات التجريبية"
                Icon={SparklesIcon}
                items={ADMIN_QA_PREVIEW_ITEMS}
                activeHref={activeHref}
                onClose={onClose}
              />
            </>
          )}

          {/* معلومات المنصة والمساعدة */}
          <div className={styles.divider} />
          <div className={styles.sectionLabel}>
            <InfoIcon size={14} />
            <span>عن EAH والمساعدة</span>
          </div>
          <ul className={styles.list}>
            {BOTTOM_ITEMS.map(({ href, label, Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  className={styles.item}
                  aria-current={activeHref === href ? 'page' : undefined}
                  onClick={onClose}
                >
                  <span className={styles.itemIcon}>
                    <Icon size={20} />
                  </span>
                  <span>{label}</span>
                </Link>
              </li>
            ))}

            <li>
              <GlobalShareAction
                canonicalUrl={siteUrl}
                className={styles.item}
                label="شارك المنصة ورمزها السريع"
              />
            </li>
          </ul>

          {/* Legal */}
          <div className={styles.divider} />
          <ul className={styles.list}>
            {LEGAL_ITEMS.map(({ href, label, Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  className={styles.item}
                  aria-current={activeHref === href ? 'page' : undefined}
                  onClick={onClose}
                >
                  <span className={styles.itemIcon}>
                    <Icon size={20} />
                  </span>
                  <span>{label}</span>
                </Link>
              </li>
            ))}
          </ul>

          {publicChannelLinks.length > 0 && (
            <>
              <div className={styles.divider} />
              <ul className={styles.list} aria-label="قنوات التواصل الرسمية">
                {publicChannelLinks.map(({ key, label, href, Icon, external }) => (
                  <li key={key}>
                    <a
                      href={href}
                      target={external ? '_blank' : undefined}
                      rel={external ? 'noopener noreferrer' : undefined}
                      className={styles.item}
                    >
                      <span className={styles.itemIcon}>
                        <Icon size={20} />
                      </span>
                      <span>{label}</span>
                      {external && (
                        <span className={styles.externalIcon}>
                          <ExternalLinkIcon size={14} />
                        </span>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}

          {/* Login/Logout */}
          {isLoggedIn ? (
            <>
              <div className={styles.divider} />
              <ul className={styles.list}>
                {logoutError && (
                  <li>
                    <p className={styles.logoutError} role="alert" aria-live="polite">
                      {logoutError}
                    </p>
                  </li>
                )}
                <li>
                  <button
                    type="button"
                    className={`${styles.item} ${styles.logout}`}
                    onClick={handleLogout}
                    disabled={logoutPending}
                    aria-busy={logoutPending}
                  >
                    <span className={styles.itemIcon}>
                      <LogoutIcon size={20} />
                    </span>
                    <span>{logoutPending ? 'جاري تسجيل الخروج...' : 'خروج'}</span>
                  </button>
                </li>
              </ul>
            </>
          ) : (
            <>
              <div className={styles.divider} />
              <Link href="/auth" className={styles.loginCta} onClick={onClose}>
                ادخل بسرعة
              </Link>
            </>
          )}

          <footer className={styles.footer}>
            <p className={styles.footerLine}>
              صنع بـ <span className={styles.heart}>♥</span> في شبين القناطر
            </p>
            <p className={styles.footerLine}>فلسطين في القلب 🇵🇸</p>
            <p className={styles.footerVersion}>{appVersion}</p>
          </footer>
        </nav>
      </aside>
    </>
  )
}
