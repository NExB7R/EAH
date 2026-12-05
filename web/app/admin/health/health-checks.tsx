'use client'

import { useState, useTransition } from 'react'
import styles from './health-checks.module.css'
import type { HealthChecksResult, CheckStatus } from '@/lib/data/health-checks'

const STATUS_ICON: Record<CheckStatus, string> = {
  ok: '✅',
  warning: '⚠️',
  error: '❌',
}


const FIXABLE_CHECKS = new Set(['published-without-branch', 'orphan-branches', 'stale-orders'])
const FIX_DETAILS: Record<string, string> = {
  'published-without-branch': 'سيُنشئ فرعًا أساسيًا للأنشطة المنشورة التي لا تملك فرعًا أساسيًا.',
  'orphan-branches': 'سيحذف سجلات الفروع التي لا ترتبط بأي نشاط. راجع البيانات قبل التأكيد.',
  'stale-orders': 'سيُنهي الطلبات المرسلة أو المشاهدة التي مر عليها أكثر من 24 ساعة.',
}

const STATUS_LABEL: Record<CheckStatus, string> = {
  ok: 'سليم',
  warning: 'تحذير',
  error: 'خطأ',
}

export default function HealthChecks({ initialResult }: { initialResult: HealthChecksResult | null }) {
  const [result, setResult] = useState<HealthChecksResult | null>(initialResult)
  const [isPending, startTransition] = useTransition()
  const [fixing, setFixing] = useState<string | null>(null)
  const [confirming, setConfirming] = useState<string | null>(null)
  const [actionError, setActionError] = useState('')
  const [actionMessage, setActionMessage] = useState('')

  const runChecks = () => {
    startTransition(async () => {
      try {
        const res = await fetch('/api/admin/health-checks', { cache: 'no-store' })
        if (!res.ok) throw new Error('health check failed')
        const data = (await res.json()) as HealthChecksResult
        setResult(data)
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
        body: JSON.stringify({ checkId }),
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

  const handleFix = async (checkId: string) => {
    setFixing(checkId)
    try {
      const res = await fetch('/api/admin/health-checks/fix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checkId }),
      })
      const data = (await res.json()) as { ok: boolean; message?: string; error?: string }
      if (data.ok) {
        // إعادة الفحص بعد الإصلاح
        runChecks()
      } else {
        alert(data.error ?? 'فشل الإصلاح')
      }
    } catch {
      alert('فشل الاتصال')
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
            تشغيل سريع للتأكد من سلامة قاعدة البيانات والـ triggers والبيانات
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
                  {FIXABLE_CHECKS.has(check.id) && check.status !== 'ok' && (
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
