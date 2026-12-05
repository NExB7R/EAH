'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import styles from './admin-advisor.module.css'

type Summary = {
  total: number
  healthy: number
  warnings: number
  errors: number
  last24h: number
  last7d: number
  unresolved: number
  critical24h: number
}

type AdvisorResponse =
  | { ok: true; reply: string; checkedAt: string; summary: Summary }
  | { ok: false; error: string }

export default function AdminAdvisor() {
  const [question, setQuestion] = useState('')
  const [reply, setReply] = useState('')
  const [summary, setSummary] = useState<Summary | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function analyze(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (loading) return

    setLoading(true)
    setError('')
    setReply('')
    try {
      const response = await fetch('/api/admin/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: question.trim() || undefined }),
        cache: 'no-store',
      })
      const payload = (await response.json().catch(() => null)) as AdvisorResponse | null
      if (!response.ok || !payload?.ok) {
        setError(payload && !payload.ok ? payload.error : 'تعذر الاتصال بمساعد الإدارة')
        return
      }
      setReply(payload.reply)
      setSummary(payload.summary)
    } catch {
      setError('تعذر الاتصال بمساعد الإدارة. حاول مرة أخرى.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className={styles.panel} aria-labelledby="admin-advisor-title">
      <div className={styles.heading}>
        <span className={styles.icon} aria-hidden="true">✦</span>
        <div className={styles.headingText}>
          <h2 id="admin-advisor-title">مساعد إدارة EAH</h2>
          <p>يفحص المؤشرات ويشرح لك ما يحتاج انتباهك بلغة واضحة</p>
        </div>
        <span className={styles.mode}>تشخيص فقط</span>
      </div>

      <form className={styles.form} onSubmit={analyze}>
        <label className={styles.label} htmlFor="admin-advisor-question">
          اسأل عن حالة المنصة (اختياري)
        </label>
        <textarea
          id="admin-advisor-question"
          value={question}
          onChange={(event) => setQuestion(event.target.value.slice(0, 400))}
          maxLength={400}
          rows={2}
          placeholder="مثلاً: ما أهم مشكلة تحتاج تدخلي الآن؟"
          className={styles.input}
        />
        <div className={styles.actions}>
          <span className={styles.hint}>لا يغيّر أي بيانات ولا ينفذ إجراءات</span>
          <button type="submit" disabled={loading} className={styles.button}>
            {loading ? 'جاري الفحص والتحليل…' : 'حلّل حالة المنصة'}
          </button>
        </div>
      </form>

      {error && <p className={styles.error} role="alert">{error}</p>}
      {reply && (
        <div className={styles.result} aria-live="polite" aria-busy={loading}>
          {summary && (
            <div className={styles.stats} aria-label="ملخص الفحوص">
              <span>الفحوص: {summary.total}</span>
              <span>تحذيرات: {summary.warnings}</span>
              <span>أخطاء: {summary.errors}</span>
              <span>حرجة خلال 24 ساعة: {summary.critical24h}</span>
            </div>
          )}
          <div className={styles.reply}>{reply}</div>
          <Link href="/admin/health" className={styles.detailsLink}>فتح صحة النظام وسجل الأخطاء ←</Link>
        </div>
      )}
    </section>
  )
}
