'use client'

import { useId, useMemo, useState } from 'react'
import { SearchIcon, CloseIcon, FileTextIcon } from '@/components/icons'
import AdminOrderCard from './order-card'
import styles from './orders.module.css'
import motionStyles from './orders-motion.module.css'
import type { OrderAttachmentPreview } from '@/lib/types/order-attachments'

type Order = {
  id: string
  order_code: string
  status: string
  items: string | null
  notes: string | null
  customer_name: string | null
  customer_phone: string | null
  created_at: string
  expected_delivery_at: string | null
  payment_method: string | null
  attachments: OrderAttachmentPreview[]
  business_name: string
  business_slug: string
  business_id: string
}

const FILTERS = [
  { key: 'all', label: 'الكل' },
  { key: 'pending', label: 'معلقة' },
  { key: 'in_progress', label: 'نشطة' },
  { key: 'delivered', label: 'اتسلّمت' },
  { key: 'cancelled', label: 'ملغية' },
] as const

type FilterKey = (typeof FILTERS)[number]['key']

const PENDING = ['sent', 'seen']
const IN_PROGRESS = ['accepted', 'preparing', 'on_way']
const CANCELLED = ['rejected', 'cancelled', 'expired']

export default function AdminOrdersList({ orders }: { orders: Order[] }) {
  const resultsId = useId()
  const [filter, setFilter] = useState<FilterKey>('all')
  const [q, setQ] = useState('')

  const counts = useMemo(() => {
    return {
      all: orders.length,
      pending: orders.filter((o) => PENDING.includes(o.status)).length,
      in_progress: orders.filter((o) => IN_PROGRESS.includes(o.status)).length,
      delivered: orders.filter((o) => o.status === 'delivered').length,
      cancelled: orders.filter((o) => CANCELLED.includes(o.status)).length,
    }
  }, [orders])

  const filtered = useMemo(() => {
    let result = orders
    if (filter === 'pending') result = result.filter((o) => PENDING.includes(o.status))
    else if (filter === 'in_progress') result = result.filter((o) => IN_PROGRESS.includes(o.status))
    else if (filter === 'delivered') result = result.filter((o) => o.status === 'delivered')
    else if (filter === 'cancelled') result = result.filter((o) => CANCELLED.includes(o.status))

    const query = q.trim().toLocaleLowerCase('ar-EG')
    if (query) {
      result = result.filter(
        (o) =>
          o.order_code.toLocaleLowerCase('ar-EG').includes(query) ||
          (o.customer_name ?? '').toLocaleLowerCase('ar-EG').includes(query) ||
          (o.business_name ?? '').toLocaleLowerCase('ar-EG').includes(query) ||
          (o.customer_phone ?? '').includes(query),
      )
    }
    return result
  }, [orders, filter, q])

  const clearFilters = () => {
    setQ('')
    setFilter('all')
  }

  if (orders.length === 0) {
    return (
      <div
        className={styles.empty + ' ' + motionStyles.emptyScene}
        data-eah-scene="admin-orders-no-inventory"
        role="status"
      >
        <FileTextIcon size={36} />
        <p className={styles.emptyTitle}>مفيش طلبات لسه</p>
        <small className={styles.emptySub}>كل طلب جديد من أي نشاط هيظهر هنا فوراً</small>
      </div>
    )
  }

  return (
    <>
      <div
        className={styles.searchWrap + ' ' + motionStyles.searchScene}
        data-eah-scene="admin-orders-search"
        role="search"
        aria-label="البحث في الطلبات"
      >
        <SearchIcon size={16} className={styles.searchIcon} />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="ابحث برقم الطلب أو اسم المستخدم أو اسم النشاط..."
          aria-label="البحث في الطلبات"
          className={styles.searchInput}
          dir="rtl"
        />
        {q && (
          <button
            type="button"
            onClick={() => setQ('')}
            className={styles.searchClear}
            aria-label="مسح البحث"
          >
            <CloseIcon size={14} />
          </button>
        )}
      </div>

      <div
        className={styles.filters + ' ' + motionStyles.filtersScene}
        data-eah-scene="admin-orders-filters"
        role="group"
        aria-label="تصفية الطلبات حسب الحالة"
      >
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={`${styles.filterBtn} ${filter === f.key ? styles.filterActive : ''}`}
            aria-pressed={filter === f.key}
            aria-controls={resultsId}
          >
            <span>{f.label}</span>
            <span className={styles.filterCount}>{counts[f.key].toLocaleString('ar-EG')}</span>
          </button>
        ))}
      </div>

      <div
        className={styles.resultCount + ' ' + motionStyles.countScene}
        data-eah-scene="admin-orders-count"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {filtered.length.toLocaleString('ar-EG')} نتيجة
      </div>

      <section
        id={resultsId}
        className={styles.results + ' ' + motionStyles.queueScene}
        data-eah-scene="admin-orders-results"
        aria-label="نتائج الطلبات"
      >
        {filtered.length === 0 ? (
          <div className={styles.empty} role="region" aria-label="لا توجد طلبات مطابقة">
            <FileTextIcon size={32} />
            <p className={styles.emptyTitle}>لا توجد طلبات مطابقة</p>
            <small className={styles.emptySub}>
              {q.trim()
                ? 'جرّب البحث برقم الطلب أو اسم المستخدم أو اسم النشاط.'
                : 'لا توجد طلبات ضمن الحالة المحددة حالياً.'}
            </small>
            <button type="button" onClick={clearFilters} className={styles.emptyAction}>
              عرض كل الطلبات
            </button>
          </div>
        ) : (
          <div className={styles.list}>
            {filtered.map((o) => (
              <AdminOrderCard key={o.id} order={o} />
            ))}
          </div>
        )}
      </section>
    </>
  )
}
