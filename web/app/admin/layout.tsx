import Link from 'next/link'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import {
  ExternalLinkIcon,
  LayoutDashboardIcon,
  StoreIcon,
} from '@/components/icons'
import { getUserSession } from '@/lib/data/user'
import styles from './admin.module.css'

const SECTION_LABELS = [
  { prefix: '/admin/businesses/new', label: 'إضافة نشاط' },
  { prefix: '/admin/businesses', label: 'إدارة الأنشطة' },
  { prefix: '/admin/users', label: 'إدارة المستخدمين' },
  { prefix: '/admin/insights', label: 'تقارير الأنشطة' },
  { prefix: '/admin/subscriptions', label: 'الاشتراكات' },
  { prefix: '/admin/announcements', label: 'إعلانات المنصة' },
  { prefix: '/admin/moderation', label: 'المراجعة والإشراف' },
  { prefix: '/admin/notifications', label: 'مركز الإشعارات' },
  { prefix: '/admin/business-types', label: 'أنواع الأنشطة' },
  { prefix: '/admin/featured', label: 'الأنشطة المميزة' },
  { prefix: '/admin/analytics', label: 'التحليلات' },
  { prefix: '/admin/orders', label: 'إدارة الطلبات' },
  { prefix: '/admin/reports', label: 'البلاغات' },
  { prefix: '/admin/fraud', label: 'مكافحة الاحتيال' },
  { prefix: '/admin/audit', label: 'سجل التدقيق' },
  { prefix: '/admin/health', label: 'صحة النظام' },
  { prefix: '/admin/settings', label: 'إعدادات المنصة' },
  { prefix: '/admin/profile', label: 'الملف الشخصي' },
  { prefix: '/admin/studio', label: 'استوديو المنصة' },
]

function getCurrentSection(pathname: string): string {
  return (
    SECTION_LABELS.find(
      ({ prefix }) => pathname === prefix || pathname.startsWith(prefix + '/'),
    )?.label ?? 'نظرة عامة'
  )
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const [session, requestHeaders] = await Promise.all([getUserSession(), headers()])
  if (!session) redirect('/auth?next=/admin')
  if (session.role !== 'super_admin') redirect('/')

  const pathname = requestHeaders.get('x-pathname') ?? '/admin'
  const currentSection = getCurrentSection(pathname)

  return (
    <main className={styles.page}>
      <a className={styles.skipLink} href="#admin-content">
        تخطي إلى المحتوى الرئيسي
      </a>

      <div className={styles.workspaceBar}>
        <div className={styles.workspaceIdentity}>
          <span className={styles.workspaceMark} aria-hidden="true">
            <LayoutDashboardIcon size={20} />
          </span>
          <div className={styles.workspaceText}>
            <span className={styles.workspaceEyebrow}>EAH · مساحة الإدارة</span>
            <nav className={styles.workspaceBreadcrumb} aria-label="مسار الصفحة">
              <Link href="/admin">لوحة التحكم</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{currentSection}</span>
            </nav>
          </div>
        </div>

        <div className={styles.workspaceActions}>
          <Link href="/admin/businesses/new" className={styles.workspacePrimary}>
            <StoreIcon size={16} />
            <span>إضافة نشاط</span>
          </Link>
          <Link href="/" className={styles.workspaceSecondary}>
            <ExternalLinkIcon size={15} />
            <span>عرض المنصة</span>
          </Link>
        </div>
      </div>

      <div id="admin-content" className={styles.content} tabIndex={-1}>
        {children}
      </div>
    </main>
  )
}
