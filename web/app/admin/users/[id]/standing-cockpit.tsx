'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { manageStandingAction } from '../actions'
import type { StandingEvent } from '@/lib/data/admin-user-detail'
import type { ViolationStats } from '@/lib/data/violation-stats'
import { AlertIcon, CheckCircleIcon, ClockIcon, ShieldCheckIcon } from '@/components/icons'
import styles from './standing-cockpit.module.css'

type Props = {
  userId: string
  currentStanding: string
  currentReason: string | null
  expiresAt: string | null
  history: StandingEvent[]
  historyAvailable: boolean
  violationStats: ViolationStats
}

const STANDING_LABELS: Record<string, string> = {
  excellent: 'عضو مميز',
  good: 'عضو',
  warning: 'تحت المراقبة',
  restricted: 'مقيد',
  suspended: 'موقوف',
}

const ACTION_LABELS: Record<string, string> = {
  warn: 'تحذير',
  restrict: 'تقييد',
  suspend: 'إيقاف',
  pardon: 'إعفاء',
  auto_penalize: 'إجراء تلقائي',
  auto_expire: 'انتهاء تلقائي',
}

const ACTIONS = [
  { value: 'pardon', label: 'إعفاء', className: 'neutral' },
  { value: 'warn', label: 'تحذير', className: 'warning' },
  { value: 'restrict', label: 'تقييد', className: 'warning' },
  { value: 'suspend', label: 'إيقاف', className: 'danger' },
] as const

export default function StandingCockpit({
  userId,
  currentStanding,
  currentReason,
  expiresAt,
  history,
  historyAvailable,
  violationStats,
}: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [actionType, setActionType] = useState<(typeof ACTIONS)[number]['value']>('warn')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const weighted = Math.max(0, violationStats?.weighted ?? 0)
  const total = Math.max(0, violationStats?.total ?? 0)
  const progress = Math.min((weighted / 10) * 100, 100)
  const progressTone =
    weighted >= 6
      ? styles.progressDanger
      : weighted >= 3
        ? styles.progressWarning
        : styles.progressNeutral
  const standingClass =
    currentStanding === 'suspended'
      ? styles.statusDanger
      : currentStanding === 'restricted' || currentStanding === 'warning'
        ? styles.statusWarning
        : currentStanding === 'excellent'
          ? styles.statusSuccess
          : styles.statusNeutral

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (loading) return

    setLoading(true)
    setError(null)
    setSuccess(null)

    const formData = new FormData(event.currentTarget)
    formData.set('userId', userId)
    formData.set('action', actionType)

    try {
      const result = await manageStandingAction(formData)
      if (!result.ok) {
        setError(result.error || 'تعذر حفظ الإجراء. لم يتم تأكيد أي تغيير.')
        return
      }

      setShowForm(false)
      setSuccess('تم حفظ الإجراء وتحديث حالة الحساب.')
      router.refresh()
    } catch {
      setError('تعذر تنفيذ الإجراء حاليًا. لم يتم تأكيد أي تغيير.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className={styles.panel} aria-labelledby="standing-cockpit-title">
      <header className={styles.header}>
        <div className={styles.heading}>
          <span className={styles.headingIcon}>
            <ShieldCheckIcon size={18} />
          </span>
          <div>
            <h2 id="standing-cockpit-title" className={styles.title}>
              لوحة قيادة الالتزام
            </h2>
            <p className={styles.subtitle}>حالة الحساب والإجراءات الإدارية وسجلها</p>
          </div>
        </div>
        <span className={styles.automation}>
          <CheckCircleIcon size={13} /> المتابعة التلقائية مفعّلة
        </span>
      </header>

      <div className={styles.currentStatus}>
        <span className={`${styles.statusBadge} ${standingClass}`}>
          <span className={styles.statusDot} />
          {STANDING_LABELS[currentStanding] || currentStanding}
        </span>
        {expiresAt && (
          <span className={styles.expiry}>
            ينتهي: {new Date(expiresAt).toLocaleString('ar-EG-u-nu-latn')}
          </span>
        )}
      </div>

      {currentReason && <p className={styles.reason}>السبب الأخير: {currentReason}</p>}

      <div className={styles.violations}>
        {violationStats.available ? (
          <>
            <div className={styles.violationsHeader}>
              <div>
                <span className={styles.violationsTitle}>المخالفات خلال 30 يومًا</span>
                <strong className={styles.violationsValue}>{weighted} نقطة</strong>
                <span className={styles.violationsCount}>({total} مخالفة)</span>
              </div>
              {violationStats.nextThreshold && (
                <span className={styles.threshold}>
                  متبقٍ {Math.max(0, violationStats.nextThreshold.at - weighted)} إلى{' '}
                  {violationStats.nextThreshold.level}
                </span>
              )}
            </div>
            <div
              className={styles.progressTrack}
              role="progressbar"
              aria-label="مؤشر نقاط المخالفات"
              aria-valuemin={0}
              aria-valuemax={10}
              aria-valuenow={Math.min(weighted, 10)}
            >
              <span
                className={`${styles.progressFill} ${progressTone}`}
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className={styles.progressHint}>
              المؤشر يوضح الاقتراب من عتبات المراجعة، وليس تقييمًا عامًا للمستخدم.
            </p>
          </>
        ) : (
          <p className={styles.empty} role="status">
            تعذر تحميل بيانات المخالفات حاليًا. أعد تحميل الصفحة للمحاولة مرة أخرى.
          </p>
        )}
      </div>

      <div className={styles.actionArea}>
        <h3 className={styles.subheading}>إجراء إداري</h3>
        <div className={styles.actionGrid}>
          {ACTIONS.map((action) => (
            <button
              key={action.value}
              type="button"
              disabled={loading}
              className={`${styles.actionButton} ${action.className === 'danger' ? styles.actionDanger : action.className === 'warning' ? styles.actionWarning : styles.actionNeutral}`}
              onClick={() => {
                setActionType(action.value)
                setError(null)
                setSuccess(null)
                setShowForm(true)
              }}
            >
              {action.label}
            </button>
          ))}
        </div>
      </div>

      {showForm && (
        <form key={actionType} onSubmit={handleSubmit} className={styles.form}>
          <h3 className={styles.subheading}>تأكيد: {ACTION_LABELS[actionType]}</h3>
          {actionType !== 'pardon' && (
            <label className={styles.field}>
              <span className={styles.fieldLabel}>المدة بالأيام — صفر يعني إجراء دائم</span>
              <input
                type="number"
                name="durationDays"
                min={0}
                max={3650}
                defaultValue={actionType === 'warn' ? 7 : actionType === 'restrict' ? 30 : 0}
                className={styles.input}
                disabled={loading}
                required
              />
            </label>
          )}
          <label className={styles.field}>
            <span className={styles.fieldLabel}>سبب الإجراء</span>
            <input
              type="text"
              name="reason"
              minLength={3}
              maxLength={300}
              defaultValue=""
              className={styles.input}
              dir="rtl"
              disabled={loading}
              required
            />
          </label>
          {error && (
            <p className={styles.error} role="alert">
              <AlertIcon size={15} />
              {error}
            </p>
          )}
          <div className={styles.formActions}>
            <button
              type="button"
              className={styles.cancelButton}
              disabled={loading}
              onClick={() => setShowForm(false)}
            >
              إلغاء
            </button>
            <button type="submit" className={styles.submitButton} disabled={loading}>
              {loading ? 'جارٍ التنفيذ…' : 'تأكيد الإجراء'}
            </button>
          </div>
        </form>
      )}

      {error && !showForm && (
        <p className={styles.error} role="alert">
          <AlertIcon size={15} />
          {error}
        </p>
      )}
      {success && (
        <p className={styles.success} role="status">
          <CheckCircleIcon size={15} />
          {success}
        </p>
      )}

      <div className={styles.history}>
        <h3 className={styles.subheading}>
          <ClockIcon size={15} />
          سجل الإجراءات
        </h3>
        {!historyAvailable ? (
          <p className={styles.empty} role="status">
            تعذر تحميل سجل الإجراءات حاليًا. أعد تحميل الصفحة للمحاولة مرة أخرى.
          </p>
        ) : history.length === 0 ? (
          <p className={styles.empty}>لا توجد إجراءات سابقة مسجلة.</p>
        ) : (
          <ul className={styles.historyList}>
            {history.map((event) => (
              <li key={event.id} className={styles.historyItem}>
                <div className={styles.historyTop}>
                  <strong>{ACTION_LABELS[event.action] || event.action}</strong>
                  <time dateTime={event.created_at}>
                    {new Date(event.created_at).toLocaleString('ar-EG-u-nu-latn', {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    })}
                  </time>
                </div>
                {event.reason && <p>السبب: {event.reason}</p>}
                <span>بواسطة: {event.admin_name || 'النظام التلقائي'}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
