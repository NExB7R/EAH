import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { getUserSession } from '@/lib/data/user'
import styles from './admin.module.css'
import PageHeader from '@/components/page-header'
import AdminSidebar from '@/components/admin/admin-sidebar'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getUserSession()
  if (!session) redirect('/auth?next=/admin')
  if (session.role !== 'super_admin') redirect('/')

  return (
    <main className={styles.page}>
      <a className={styles.skipLink} href="#admin-content">
        تخطي إلى المحتوى الرئيسي
      </a>
      <div className={styles.mobileHeader}>
        <PageHeader showBack={false} logoSize="sm" compact />
      </div>
      <div className={styles.shell}>
        <AdminSidebar />
        <div id="admin-content" className={styles.content} tabIndex={-1}>
          {children}
        </div>
      </div>
    </main>
  )
}
