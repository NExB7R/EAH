'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { usePathname } from 'next/navigation'
import {
  CrownGoldIcon,
  CloseIcon,
  SendIcon,
  AlertIcon,
  CompassIcon,
  TagIcon,
  TrendingUpIcon,
  UserIcon,
} from './icons'
import styles from './ai-widget.module.css'

// ═══════════════════════════════════════════════════════════
// EAH — AI Widget (Floating Assistant)
// ═══════════════════════════════════════════════════════════

type Msg = { role: 'user' | 'assistant'; content: string }

const SUGGESTIONS = [
  {
    title: 'اكتشف مكان',
    description: 'مطعم أو خدمة قريبة منك',
    prompt: 'رشّحلي أماكن قريبة مني',
    Icon: CompassIcon,
  },
  {
    title: 'العروض المتاحة',
    description: 'اعرف الجديد والخصومات',
    prompt: 'إيه العروض المتاحة دلوقتي؟',
    Icon: TagIcon,
  },
  {
    title: 'الأكثر تفاعلًا',
    description: 'أنشطة عليها ترند',
    prompt: 'إيه الأنشطة اللي عليها ترند؟',
    Icon: TrendingUpIcon,
  },
  {
    title: 'حسابي على EAH',
    description: 'نقاطي ومفضلاتي ومتابعاتي',
    prompt: 'وريني نقاطي ومفضلاتي',
    Icon: UserIcon,
  },
]

export default function AiWidget() {
  const pathname = usePathname()
  const isBusinessDetail = pathname === '/businesses' || pathname.startsWith('/businesses/')
  const [open, setOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<Msg[]>([])
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, pending])

  useEffect(() => {
    const openFromDock = () => setOpen(true)
    window.addEventListener('eah:open-ai', openFromDock)
    return () => window.removeEventListener('eah:open-ai', openFromDock)
  }, [])

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('eah:ai-state', { detail: { open } }))
  }, [open])

  useEffect(() => {
    const syncMenuState = (event: Event) => {
      const detail = (event as CustomEvent<{ open?: boolean }>).detail
      setMenuOpen(detail?.open === true)
    }

    window.addEventListener('eah:menu-state', syncMenuState)
    return () => window.removeEventListener('eah:menu-state', syncMenuState)
  }, [])

  useEffect(() => {
    if (!open) return

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousBodyOverflow = document.body.style.overflow
    inputRef.current?.focus()
    const getFocusableElements = () =>
      Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter((element) => element.getAttribute('aria-hidden') !== 'true')

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        return
      }
      if (event.key !== 'Tab') return

      const focusable = getFocusableElements()
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (!first || !last) {
        event.preventDefault()
        dialogRef.current?.focus()
        return
      }

      const focusIsInside = dialogRef.current?.contains(document.activeElement) ?? false
      if (!focusIsInside) {
        event.preventDefault()
        if (event.shiftKey) last.focus()
        else first.focus()
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousBodyOverflow
      previouslyFocused?.focus()
    }
  }, [open])

  const send = (text: string) => {
    const msg = text.trim()
    if (!msg || pending) return
    setError(null)
    setInput('')

    const history = messages.slice(-6)
    setMessages((m) => [...m, { role: 'user', content: msg }])

    startTransition(async () => {
      try {
        const res = await fetch('/api/ai/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: msg, history }),
        })
        const data = await res.json()
        if (data.ok) {
          setMessages((m) => [...m, { role: 'assistant', content: data.reply }])
        } else {
          setError(data.error ?? 'حصلت مشكلة')
        }
      } catch {
        setError('الاتصال فشل، جرب تاني')
      }
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    send(input)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send(input)
    }
  }

  return (
    <>
      <button
        type="button"
        className={`${styles.fab} ${isBusinessDetail ? styles.fabOnBusinessDetail : ''} ${open || menuOpen ? styles.fabHidden : ''}`}
        onClick={() => setOpen(true)}
        aria-label="فتح EAH AI"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? 'eah-ai-dialog' : undefined}
        aria-hidden={menuOpen || undefined}
        tabIndex={open || menuOpen ? -1 : 0}
      >
        <CrownGoldIcon size={22} />
        <span className={styles.fabLabel}>EAH AI</span>
      </button>

      {open && (
        <>
          <div className={styles.backdrop} onClick={() => setOpen(false)} aria-hidden />

          <div
            ref={dialogRef}
            className={styles.panel}
            id="eah-ai-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="eah-ai-title"
            aria-describedby="eah-ai-description"
            tabIndex={-1}
          >
            <header className={styles.header}>
              <span className={styles.headerIcon}>
                <CrownGoldIcon size={18} />
              </span>
              <div className={styles.headerText}>
                <h3 id="eah-ai-title" className={styles.headerTitle}>
                  EAH AI
                </h3>
                <p id="eah-ai-description" className={styles.headerSub}>
                  مساعدك الذكي لاكتشاف الأنشطة والخدمات
                </p>
              </div>
              <div className={styles.headerActions}>
                {messages.length > 0 && (
                  <button
                    type="button"
                    className={styles.newChat}
                    onClick={() => {
                      setMessages([])
                      setInput('')
                      setError(null)
                    }}
                  >
                    محادثة جديدة
                  </button>
                )}
                <button
                  type="button"
                  className={styles.close}
                  onClick={() => setOpen(false)}
                  aria-label="إغلاق"
                >
                  <CloseIcon size={16} />
                </button>
              </div>
            </header>

            <div ref={scrollRef} className={styles.messages}>
              {messages.length === 0 && (
                <div className={styles.empty}>
                  <span className={styles.emptyIcon}>
                    <CrownGoldIcon size={28} />
                  </span>
                  <p className={styles.emptyText}>
                    أنا EAH AI. أساعدك تلاقي المكان المناسب، تعرف العروض والترند، وتتابع نشاطك داخل
                    المنصة.
                  </p>
                  <p className={styles.suggestionLabel}>ابدأ بسؤال جاهز</p>
                  <div className={styles.suggestions}>
                    {SUGGESTIONS.map(({ title, description, prompt, Icon }) => (
                      <button
                        key={title}
                        type="button"
                        onClick={() => send(prompt)}
                        className={styles.suggestion}
                        aria-label={prompt}
                      >
                        <span className={styles.suggestionIcon}>
                          <Icon size={18} />
                        </span>
                        <span className={styles.suggestionContent}>
                          <strong className={styles.suggestionTitle}>{title}</strong>
                          <small className={styles.suggestionDescription}>{description}</small>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`${styles.msg} ${m.role === 'user' ? styles.msgUser : styles.msgAi}`}
                >
                  {m.role === 'assistant' && (
                    <span className={styles.msgAvatar}>
                      <CrownGoldIcon size={12} />
                    </span>
                  )}
                  <div className={styles.bubble}>{m.content}</div>
                </div>
              ))}

              {pending && (
                <div className={`${styles.msg} ${styles.msgAi}`}>
                  <span className={styles.msgAvatar}>
                    <CrownGoldIcon size={12} />
                  </span>
                  <div className={styles.bubble}>
                    <span className={styles.typing} role="status" aria-label="جاري الرد">
                      <span></span>
                      <span></span>
                      <span></span>
                    </span>
                  </div>
                </div>
              )}

              {error && (
                <div className={styles.error}>
                  <AlertIcon size={14} />
                  <span>{error}</span>
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="اكتب سؤالك…"
                maxLength={500}
                rows={1}
                className={styles.input}
                disabled={pending}
                dir="rtl"
              />
              <button
                type="submit"
                disabled={pending || !input.trim()}
                className={styles.sendBtn}
                aria-label="إرسال"
              >
                <SendIcon size={16} />
              </button>
            </form>
          </div>
        </>
      )}
    </>
  )
}
