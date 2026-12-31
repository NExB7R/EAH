'use client'

import { useState, useTransition } from 'react'
import styles from './health-checks.module.css'
import type { HealthChecksResult, CheckStatus } from '@/lib/data/health-checks'
import type { HealthCheckRunSummary } from '@/lib/data/health-check-history'
import { canOfferHealthRepair, getHealthCheckNextStep } from '@/lib/data/health-check-utils'

const STATUS_ICON: Record<CheckStatus, string> = {
  ok: '✅',
  warning: '⚠️',
  error: '❌',
}


const FIX_DETAILS: Record<string, string> = {
  'published-without-branch': 'سيُنشئ فرعًا أساسيًا للأنشطة المنشورة غير التجريبية التي لا تملك فرعًا أساسيًا.',
  'orphan-branches': 'سيحذف سجلات الفروع التي لا ترتبط بأي نشاط. راجع البيانات قبل التأكيد.',
  'stale-orders': 'سيُنهي الطلبات المرسلة أو المشاهدة التي مر عليها أكثر من 24 ساعة.',
}

const STATUS_LABEL: Record<CheckStatus, string> = {
  ok: 'سليم',
  warning: 'تحذير',
  error: 'خطأ',
}

type HealthChecksPayload = HealthChecksResult & {
  recentRuns?: HealthCheckRunSummary[]
  historyAvailable?: boolean
}

type HealthChecksProps = {
  initialResult: HealthChecksResult | null
  initialHistory?: HealthCheckRunSummary[]
  historyAvailable?: boolean
}

function formatRunTimestamp(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'وقت غير معروف' : date.toLocaleString('ar-EG')
}

function formatDuration(value: number): string {
  if (!Number.isFinite(value) || value < 0) return '—'
  if (value < 1000) return `${Math.round(value)} مللي ثانية`
  return `${(value / 1000).toLocaleString('ar-EG', { maximumFractionDigits: 1 })} ثانية`
}

const RUN_STATUS_LABEL = {
  ok: 'اكتمل دون تحذيرات',
  warning: 'اكتمل مع تحذيرات',
  error: 'اكتمل مع أخطاء',
} as const

const RUN_SOURCE_LABEL = {
  manual: 'فحص يدوي',
  scheduled: 'فحص تلقائي',
} as const

export default function HealthChecks({
  initialResult,
  initialHistory = [],
  historyAvailable = false,
}: HealthChecksProps) {
  const [result, setResult] = useState<HealthChecksResult | null>(initialResult)
  const [history, setHistory] = useState<HealthCheckRunSummary[]>(initialHistory)
  const [historyReady, setHistoryReady] = useState(historyAvailable)
  const [isPending, startTransition] = useTransition()
  const [fixing, setFixing] = useState<string | null>(null)
  const [confirming, setConfirming] = useState<string | null>(null)
  const [actionError, setActionError] = useState('')
  const [actionMessage, setActionMessage] = useState('')

  const runChecks = () => {
    startTransition(async () => {
      try {
        const res = await fetch('/api/admin/health-checks', { method: 'POST', cache: 'no-store' })
        if (!res.ok) throw new Error('health check failed')
        const data = (await res.json()) as HealthChecksPayload
        setResult(data)
        if (Array.isArray(data.recentRuns)) setHistory(data.recentRuns)
        if (typeof data.historyAvailable === 'boolean') setHistoryReady(data.historyAvailable)
        setActionError('')
      } catch {
        setActionError('تعذر تشغيل الفحوصات. حاول مرة أخرى.')
      }
    })
  }

  const handleFix = async (checkId: string) => {
    setFixing(checkId)
    setActionError('')
    setActionMessage('')
    try {
      const res = await fetch('/api/admin/health-checks/fix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checkId, confirmation: true }),
        cache: 'no-store',
      })
      const data = (await res.json()) as { ok: boolean; message?: string; error?: string }
      if (!res.ok || !data.ok) {
        setActionError(data.error ?? 'تعذر تنفيذ الإصلاح')
        return
      }
      setActionMessage(data.message ?? 'اكتمل الإصلاح. أعدنا فحص النظام.')
      setConfirming(null)
      runChecks()
    } catch {
      setActionError('تعذر الاتصال أثناء تنفيذ الإصلاح')
    } finally {
      setFixing(null)
    }
  }

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>🩺 فحوصات النظام</h2>
          <p className={styles.subtitle}>
            فحوصات آمنة للبيانات والخدمات، مع إرشادات واضحة دون تعديل تلقائي
          </p>
        </div>
        <button
          type="button"
          onClick={runChecks}
          disabled={isPending}
          className={styles.runBtn}
        >
          {isPending ? 'جاري الفحص...' : result ? '🔄 إعادة الفحص' : '▶ تشغيل الفحوصات'}
        </button>
      </div>

      {actionError && <p className={styles.actionError} role="alert">{actionError}</p>}
      {actionMessage && <p className={styles.actionMessage} role="status">{actionMessage}</p>}
      {result?.historySaved === false && (
        <p className={styles.historyNotice} role="status">
          اكتمل الفحص، لكن تعذر حفظه في سجل المتابعة. النتيجة الحالية ظاهرة، ولن ندّعي أنها محفوظة.
        </p>
      )}

      <section className={styles.historySection} aria-labelledby="health-history-title">
        <div className={styles.historyHeader}>
          <div>
            <h3 className={styles.historyTitle} id="health-history-title">سجل الفحوص السابقة</h3>
            <p className={styles.historySubtitle}>آخر 8 عمليات فحص مسجلة، سواء كانت يدوية أو تلقائية.</p>
          </div>
          <span className={styles.historyCount}>{historyReady ? history.length.toLocaleString('ar-EG') : '—'}</span>
        </div>

        {!historyReady ? (
          <p className={styles.historyEmpty}>
            سجل التاريخ غير متاح حاليًا. قد يحتاج تفعيل جدول السجل بعد مراجعة ترحيل قاعدة البيانات.
          </p>
        ) : history.length === 0 ? (
          <p className={styles.historyEmpty}>لا توجد فحوص مسجلة بعد. سيظهر أول فحص هنا بعد حفظه بنجاح.</p>
        ) : (
          <ol className={styles.historyList}>
            {history.map((run) => (
              <li className={styles.historyItem} key={run.id}>
                <span
                  className={`${styles.historyDot} ${styles[`historyDot-${run.status}`]}`}
                  aria-hidden="true"
                />
                <div className={styles.historyBody}>
                  <div className={styles.historyTopline}>
                    <strong className={styles.historyRunTitle}>{RUN_SOURCE_LABEL[run.source]}</strong>
                    <span className={`${styles.historyStatus} ${styles[`historyStatus-${run.status}`]}`}>
                      {RUN_STATUS_LABEL[run.status]}
                    </span>
                  </div>
                  <time className={styles.historyTime} dateTime={run.completed_at}>
                    {formatRunTimestamp(run.completed_at)}
                  </time>
                  <div className={styles.historyMeta}>
                    <span>{run.ok_count.toLocaleString('ar-EG')} سليم</span>
                    <span>{run.warning_count.toLocaleString('ar-EG')} تحذير</span>
                    <span>{run.error_count.toLocaleString('ar-EG')} خطأ</span>
                    <span>{formatDuration(run.duration_ms)}</span>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      {result && (
        <>
          {/* Summary */}
          <div className={styles.summary}>
            <div className={styles.summaryItem}>
              <span className={styles.summaryValue}>{result.totalChecks}</span>
              <span className={styles.summaryLabel}>إجمالي</span>
            </div>
            <div className={`${styles.summaryItem} ${styles.summaryOk}`}>
              <span className={styles.summaryValue}>{result.okCount}</span>
              <span className={styles.summaryLabel}>سليم</span>
            </div>
            <div className={`${styles.summaryItem} ${styles.summaryWarn}`}>
              <span className={styles.summaryValue}>{result.warnCount}</span>
              <span className={styles.summaryLabel}>تحذير</span>
            </div>
            <div className={`${styles.summaryItem} ${styles.summaryErr}`}>
              <span className={styles.summaryValue}>{result.errCount}</span>
              <span className={styles.summaryLabel}>خطأ</span>
            </div>
          </div>

          {/* Checks list */}
          <ul className={styles.list}>
            {result.checks.map((check) => (
              <li
                key={check.id}
                className={`${styles.item} ${styles[`item-${check.status}`]}`}
              >
                <span className={styles.icon}>{STATUS_ICON[check.status]}</span>
                <div className={styles.body}>
                  <div className={styles.row}>
                    <span className={styles.label}>{check.label}</span>
                    <span className={`${styles.badge} ${styles[`badge-${check.status}`]}`}>
                      {STATUS_LABEL[check.status]}
                    </span>
                  </div>
                  <p className={styles.message}>{check.message}</p>
                  {check.details && <p className={styles.details}>{check.details}</p>}
                  {check.status !== 'ok' && (
                    <div className={styles.guidance}>
                      <strong>الخطوة التالية المقترحة</strong>
                      <p>{getHealthCheckNextStep(check.id)}</p>
                      <span>لم يتم تغيير أي بيانات بسبب هذا الفحص.</span>
                    </div>
                  )}
                  {canOfferHealthRepair(check) && (
                    confirming === check.id ? (
                      <div className={styles.confirmBox} role="group" aria-label="تأكيد إصلاح المشكلة">
                        <p>{FIX_DETAILS[check.id]}</p>
                        <div className={styles.confirmActions}>
                          <button
                            type="button"
                            onClick={() => handleFix(check.id)}
                            disabled={fixing !== null}
                            className={styles.fixBtn}
                          >
                            {fixing === check.id ? 'جاري التنفيذ…' : 'تأكيد التنفيذ'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirming(null)}
                            disabled={fixing !== null}
                            className={styles.cancelBtn}
                          >
                            إلغاء
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setActionError('')
                          setActionMessage('')
                          setConfirming(check.id)
                        }}
                        disabled={fixing !== null}
                        className={styles.fixBtn}
                      >
                        مراجعة الإصلاح
                      </button>
                    )
                  )}
                </div>
              </li>
            ))}
          </ul>

          <p className={styles.timestamp}>
            آخر فحص: {new Date(result.timestamp).toLocaleString('ar-EG')}
          </p>
        </>
      )}
    </section>
  )
}
