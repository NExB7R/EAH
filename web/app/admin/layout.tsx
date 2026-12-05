import { redirect } from 'next/navigation'
import { getUserSession } from '@/lib/data/user'
import styles from './admin.module.css'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getUserSession()
  if (!session) redirect('/auth?next=/admin')
  if (session.role !== 'super_admin') redirect('/')

  return (
    <main className={styles.page}>
      <a className={styles.skipLink} href="#admin-content">
        تخطي إلى المحتوى الرئيسي
      </a>
      <div id="admin-content" className={styles.content} tabIndex={-1}>
        {children}
      </div>
    </main>
  )
}
