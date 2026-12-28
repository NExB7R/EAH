import { notFound } from 'next/navigation'
import Link from 'next/link'
import Avatar from '@/components/avatar'
import type { AppRole } from '@/lib/data/user'
import {
  getAdminUserDetail,
  getStandingEvents,
  getViolationStats,
} from '@/lib/data/admin-user-detail'
import StandingCockpit from './standing-cockpit'
import UserDetailActions from './user-detail-actions'
import {
  ArrowLeftIcon,
  StarIcon,
  StoreIcon,
  ClockIcon,
  BadgeCheckIcon,
  CrownGoldIcon,
  ShieldCheckIcon,
} from '@/components/icons'
import styles from './user-detail.module.css'

export const dynamic = 'force-dynamic'

function timeAgo(date: string) {
  const timestamp = new Date(date).getTime()
  if (!Number.isFinite(timestamp)) return '—'
  const seconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000))
  if (seconds < 60) return 'الآن'
  if (seconds < 3600) return `منذ ${Math.floor(seconds / 60)} دقيقة`
  if (seconds < 86400) return `منذ ${Math.floor(seconds / 3600)} ساعة`
  if (seconds < 2592000) return `منذ ${Math.floor(seconds / 86400)} يوم`
  if (seconds < 31536000) return `منذ ${Math.floor(seconds / 2592000)} شهر`
  return `منذ ${Math.floor(seconds / 31536000)} سنة`
}

function getRoleLabel(role: string) {
  if (role === 'super_admin') return 'الأدمن'
  if (role === 'merchant') return 'صاحب النشاط'
  return 'المستخدم'
}

function isBanActive(bannedUntil: string | null): boolean {
  return bannedUntil !== null && new Date(bannedUntil).getTime() > Date.now()
}

export default async function AdminUserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const detail = await getAdminUserDetail(id)
  if (!detail) notFound()

  const [standingHistory, violationStats] = await Promise.all([
    getStandingEvents(id),
    getViolationStats(id),
  ])
  const { profile, role, auditLogs, businesses, reviews } = detail
  const avatarRole: AppRole =
    role === 'super_admin' ? 'super_admin' : role === 'merchant' ? 'merchant' : 'customer'
  const isBanned = isBanActive(profile.banned_until)
  const joinedAt = new Date(profile.created_at).toLocaleDateString('ar-EG-u-nu-latn', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className={styles.wrap}>
      <Link href="/admin/users" className={styles.backLink}>
        <ArrowLeftIcon size={16} />
        رجوع للمستخدمين
      </Link>

      <section className={styles.headerCard} aria-labelledby="user-detail-title">
        <div className={styles.headerMain}>
          <Avatar
            displayName={profile.display_name}
            avatarUrl={profile.avatar_url}
            role={avatarRole}
            isVerified={Boolean(profile.verified_at || profile.phone_verified_at)}
            isPaidMember={profile.is_premium}
            size="lg"
          />
          <div className={styles.headerInfo}>
            <h1 id="user-detail-title" className={styles.name}>
              {profile.display_name || 'مستخدم'}
            </h1>
            <div className={styles.badges}>
              <span className={styles.badge}>{getRoleLabel(role)}</span>
              {isBanned ? (
                <span className={`${styles.badge} ${styles.badgeDanger}`}>الحساب موقوف</span>
              ) : (
                <span className={`${styles.badge} ${styles.badgeTeal}`}>الحساب نشط</span>
              )}
              {profile.is_premium && (
                <span className={`${styles.badge} ${styles.badgeGold}`}>
                  <CrownGoldIcon size={12} />
                  مميز
                </span>
              )}
              {profile.verified_at && (
                <span className={`${styles.badge} ${styles.badgeTeal}`}>
                  <BadgeCheckIcon size={12} />
                  موثّق
                </span>
              )}
              {!profile.verified_at && profile.phone_verified_at && (
                <span className={`${styles.badge} ${styles.badgeTeal}`}>
                  <ShieldCheckIcon size={12} />
                  رقم الهاتف موثّق
                </span>
              )}
            </div>
          </div>
        </div>

        <div className={styles.metaGrid}>
          <div className={styles.metaItem}>
            <span className={styles.metaLabel}>رقم الهاتف</span>
            <span className={styles.metaValue} dir="ltr">
              {profile.phone || 'غير متاح'}
            </span>
          </div>
          <div className={styles.metaItem}>
            <span className={styles.metaLabel}>تاريخ التسجيل</span>
            <span className={styles.metaValue}>{joinedAt}</span>
          </div>
          <div className={styles.metaItem}>
            <span className={styles.metaLabel}>نقاط المشاركة</span>
            <span className={styles.metaValue}>{profile.trust_score.toLocaleString('en-US')}</span>
          </div>
          {isBanned && profile.banned_until && (
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>ينتهي الإيقاف</span>
              <span className={styles.metaValue}>
                {new Date(profile.banned_until).toLocaleDateString('ar-EG-u-nu-latn')}
              </span>
            </div>
          )}
        </div>

        {profile.bio && <p className={styles.bio}>{profile.bio}</p>}
      </section>

      {role !== 'super_admin' && (
        <UserDetailActions
          userId={profile.id}
          isBanned={isBanned}
          isPremium={profile.is_premium}
          currentRole={role}
          trustScore={profile.trust_score}
        />
      )}

      <StandingCockpit
        userId={profile.id}
        currentStanding={profile.standing || 'good'}
        currentReason={profile.standing_reason}
        expiresAt={profile.standing_expires_at}
        history={standingHistory.events}
        historyAvailable={standingHistory.available}
        violationStats={violationStats}
      />

      <div className={styles.sectionGrid}>
        <section className={styles.section} aria-labelledby="user-businesses-title">
          <h2 id="user-businesses-title" className={styles.sectionTitle}>
            <StoreIcon size={17} />
            الأنشطة المرتبطة
          </h2>
          {businesses.length === 0 ? (
            <p className={styles.empty}>لا توجد أنشطة مرتبطة بالحساب.</p>
          ) : (
            <ul className={styles.list}>
              {businesses.map((business) => (
                <li key={business.id} className={styles.listItem}>
                  <Link
                    href={
                      business.is_published
                        ? `/businesses/${business.slug}`
                        : `/admin/businesses/${business.id}`
                    }
                    className={styles.listLink}
                  >
                    <span className={styles.listTitle}>{business.name}</span>
                    <span
                      className={`${styles.statusBadge} ${
                        business.is_published ? styles.badgeTeal : styles.badgeGold
                      }`}
                    >
                      {business.is_published ? 'منشور' : 'غير منشور'}
                    </span>
                  </Link>
                  <span className={styles.listMeta}>{timeAgo(business.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={styles.section} aria-labelledby="user-reviews-title">
          <h2 id="user-reviews-title" className={styles.sectionTitle}>
            <StarIcon size={17} />
            التقييمات
          </h2>
          {reviews.length === 0 ? (
            <p className={styles.empty}>لا توجد تقييمات مسجلة.</p>
          ) : (
            <ul className={styles.list}>
              {reviews.map((review) => (
                <li key={review.id} className={styles.listItem}>
                  <div className={styles.reviewHead}>
                    <span className={styles.reviewStars}>{review.rating} / 5 ★</span>
                    <span className={styles.listMeta}>{timeAgo(review.created_at)}</span>
                  </div>
                  <span className={styles.listTitle}>{review.business_name || 'نشاط'}</span>
                  {review.comment && <p className={styles.reviewComment}>{review.comment}</p>}
                  <span className={styles.statusBadge}>
                    {review.status === 'approved'
                      ? 'معتمد'
                      : review.status === 'rejected'
                        ? 'مرفوض'
                        : 'قيد المراجعة'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section
          className={`${styles.section} ${styles.fullWidth}`}
          aria-labelledby="user-audit-title"
        >
          <h2 id="user-audit-title" className={styles.sectionTitle}>
            <ClockIcon size={17} />
            آخر النشاطات
          </h2>
          {auditLogs.length === 0 ? (
            <p className={styles.empty}>لا توجد نشاطات مسجلة.</p>
          ) : (
            <ul className={styles.auditList}>
              {auditLogs.map((log) => (
                <li key={log.id} className={styles.auditItem}>
                  <div className={styles.auditBody}>
                    <span className={styles.auditAction}>{log.action}</span>
                    {log.entity_type && <span className={styles.auditType}>{log.entity_type}</span>}
                  </div>
                  <time className={styles.auditTime} dateTime={log.created_at}>
                    {timeAgo(log.created_at)}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
