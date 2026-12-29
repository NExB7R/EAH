'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { HomeIcon } from '@/components/icons'
import { CONTROL_GROUPS } from './nav-groups'
import styles from './admin-sidebar.module.css'

export default function AdminSidebar() {
  const pathname = usePathname() ?? ''
  const [query, setQuery] = useState('')
  const needle = query.trim()
  const groups = CONTROL_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => `${item.label} ${item.desc}`.includes(needle)),
  })).filter((group) => group.items.length > 0)

  return (
    <nav className={styles.sidebar} aria-label="أقسام الإدارة">
      <input
        type="search"
        className={styles.search}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="دور على أي حاجة في الإدارة"
        aria-label="ابحث في أقسام الإدارة"
      />
      <Link
        href="/admin"
        className={styles.link}
        aria-current={pathname === '/admin' ? 'page' : undefined}
      >
        <HomeIcon size={17} />
        الرئيسية
      </Link>
      {groups.map((group) => (
        <div key={group.title} className={styles.group}>
          <span className={styles.title}>{group.title}</span>
          {group.items.map(({ href, label, Icon }) => (
            <Link
              key={href}
              href={href}
              className={styles.link}
              aria-current={pathname === href ? 'page' : undefined}
            >
              <Icon size={17} />
              {label}
            </Link>
          ))}
        </div>
      ))}
      {groups.length === 0 && <p className={styles.title}>مفيش قسم بالاسم ده</p>}
    </nav>
  )
}
