import Link from 'next/link'
import { redirect } from 'next/navigation'
import { BellIcon, CrownGoldIcon } from '@/components/icons'
import { getUserSession } from '@/lib/data/user'
import { getNotifications } from '@/lib/data/account'
import AccountPageHeader from '@/components/account-page-header'
import EmptyState from '@/components/empty-state'
import PushToggle from '@/components/push-toggle'
import { isFeatureEnabled } from '@/lib/features'
import styles from './notifications.module.css'
import motionStyles from '../engagement-motion.module.css'

export default async function NotificationsPage() {
  const session = await getUserSession()
  if (!session) redirect('/auth?next=/account/notifications')

  const [notifications, pushOn] = await Promise.all([
    getNotifications(session.userId),
    isFeatureEnabled('push_enabled'),
  ])
  const unreadCount = notifications.filter((notification) => !notification.read_at).length
  const notificationCountLabel = notifications.length.toLocaleString('ar-EG')
  const unreadCountLabel = unreadCount.toLocaleString('ar-EG')

  return (
    <div>
      <div
        className={motionStyles.notificationsIdentityScene}
        data-eah-scene="notifications-identity"
      >
        <AccountPageHeader
          title="الإشعارات"
          description={`عدد الإشعارات: ${notificationCountLabel} · غير المقروء: ${unreadCountLabel}`}
        />
      </div>

      {pushOn && (
        <div
          className={styles.pushToggleWrap + ' ' + motionStyles.pushPreferenceScene}
          data-eah-scene="notifications-preferences"
        >
          <PushToggle />
        </div>
      )}

      {notifications.length === 0 ? (
        <div className={motionStyles.emptyScene} data-eah-scene="notifications-empty">
          <EmptyState
            Icon={BellIcon}
            title="مفيش إشعارات لسه"
            description={
              session.role === 'merchant'
                ? 'أول ما يوصلك طلب جديد من المستخدم، هتلاقي إشعار هنا'
                : 'تابع نشاط أو تفاعل، وهتلاقي إشعاراته هنا'
            }
          />
        </div>
      ) : (
        <ul
          className={styles.list + ' ' + motionStyles.notificationQueueScene}
          data-eah-scene="notifications-queue"
        >
          {notifications.map((n) => {
            const notificationDate = new Date(n.created_at)
            const date = notificationDate.toLocaleDateString('ar-EG', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })
            const unread = !n.read_at
            const isAnnouncement = n.notification_type === 'announcement'
            const cls = `${styles.card} ${unread ? styles.unread : ''} ${isAnnouncement ? styles.announcement : ''}`

            const inner = isAnnouncement ? (
              <>
                {unread && <span className={styles.announcementDot} aria-hidden="true" />}
                <span className={styles.announcementIcon} aria-hidden="true">
                  <CrownGoldIcon size={22} />
                </span>
                <div className={styles.body}>
                  <span className={styles.announcementBadge}>
                    <CrownGoldIcon size={10} aria-hidden="true" />
                    من إدارة EAH
                  </span>
                  <h3 className={styles.announcementTitle}>{n.title}</h3>
                  {n.body && <p className={styles.announcementDesc}>{n.body}</p>}
                  <div className={styles.announcementFooter}>
                    <span className={styles.announcementAuthor}>NourEldin B7R</span>
                    <span className={styles.announcementSep} aria-hidden="true">
                      ·
                    </span>
                    <time className={styles.date} dateTime={n.created_at}>
                      {date}
                    </time>
                    <span className={unread ? styles.unreadLabel : styles.readLabel}>
                      {unread ? 'غير مقروء' : 'مقروء'}
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <>
                {unread && <span className={styles.dot} aria-hidden="true" />}
                <div className={styles.body}>
                  <h3 className={styles.title}>{n.title}</h3>
                  {n.body && <p className={styles.desc}>{n.body}</p>}
                  <div className={styles.metaLine}>
                    <time className={styles.date} dateTime={n.created_at}>
                      {date}
                    </time>
                    <span className={unread ? styles.unreadLabel : styles.readLabel}>
                      {unread ? 'غير مقروء' : 'مقروء'}
                    </span>
                  </div>
                </div>
              </>
            )

            return (
              <li key={n.id} className={styles.item}>
                {n.deep_link ? (
                  <Link
                    href={n.deep_link}
                    className={cls}
                    aria-label={`إشعار ${unread ? 'غير مقروء' : 'مقروء'}: ${n.title}`}
                  >
                    {inner}
                  </Link>
                ) : (
                  <article className={cls}>{inner}</article>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
