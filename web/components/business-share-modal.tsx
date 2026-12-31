'use client'

import { useEffect, useRef, useState } from 'react'
import { CloseIcon, ShareIcon, CheckCircleIcon, WhatsAppIcon, FacebookIcon, SendIcon, InstagramIcon, TikTokIcon, XIcon, QrCodeIcon } from './icons'
import Logo from './logo'
import { buildSocialShareLinks } from '@/lib/social-share'
import styles from './business-share-modal.module.css'

type Props = { open: boolean; onClose: () => void; url: string; title: string }
type Tab = 'share' | 'qr'

async function copyText(value: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    try { await navigator.clipboard.writeText(value); return } catch { /* compatibility fallback */ }
  }
  const textarea = document.createElement('textarea')
  textarea.value = value
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  const copied = document.execCommand('copy')
  textarea.remove()
  if (!copied) throw new Error('Clipboard unavailable')
}

export default function BusinessShareModal({ open, onClose, url, title }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const [tab, setTab] = useState<Tab>('share')
  const [copied, setCopied] = useState(false)
  const [shareStatus, setShareStatus] = useState<string | null>(null)
  const [qr, setQr] = useState<{ url: string; dataUrl: string } | null>(null)
  const [qrErrorUrl, setQrErrorUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!open || tab !== 'qr') return
    let cancelled = false
    void import('qrcode')
      .then(({ default: QRCode }) => QRCode.toDataURL(url, { width: 400, margin: 2, errorCorrectionLevel: 'H', color: { dark: '#07020D', light: '#FFFFFF' } }))
      .then((dataUrl) => { if (!cancelled) setQr({ url, dataUrl }) })
      .catch(() => { if (!cancelled) setQrErrorUrl(url) })
    return () => { cancelled = true }
  }, [open, tab, url])

  useEffect(() => {
    if (!open) return
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const focusFrame = window.requestAnimationFrame(() => {
      dialogRef.current?.querySelector<HTMLElement>(
        'button:not(:disabled), a[href], input:not(:disabled), [tabindex]:not([tabindex="-1"])',
      )?.focus()
    })
    const focusableSelector = 'button:not(:disabled), a[href], input:not(:disabled), [tabindex]:not([tabindex="-1"])'
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab') return
      const focusable = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(focusableSelector) ?? [])
      if (focusable.length === 0) {
        event.preventDefault()
        return
      }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (!first || !last) return
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      window.cancelAnimationFrame(focusFrame)
      document.removeEventListener('keydown', handleKeyDown)
      previouslyFocused?.focus()
    }
  }, [open, onClose])

  if (!open) return null
  const links = buildSocialShareLinks(url, title)
  const qrDataUrl = qr?.url === url ? qr.dataUrl : null
  const qrFailed = qrErrorUrl === url

  const handleCopy = async (platform?: 'instagram' | 'tiktok') => {
    if (!links) { setShareStatus('رابط المشاركة غير صالح.'); return }
    try {
      await copyText(platform ? links.copyText : links.url)
      setCopied(!platform)
      setShareStatus(platform === 'instagram'
        ? 'اتنسخ الرابط. افتح إنستجرام والصقه في المكان المناسب لحسابك أو قصتك.'
        : platform === 'tiktok'
          ? 'اتنسخ الرابط. شاركه من قائمة مشاركة الجهاز أو أضفه إلى بايو الحساب.'
          : 'تم نسخ رابط الصفحة.')
    } catch { setCopied(false); setShareStatus('المتصفح منع النسخ. استخدم مشاركة التطبيقات أو انسخ الرابط يدويًا.') }
  }

  const handleNativeShare = async () => {
    if (!links) { setShareStatus('رابط المشاركة غير صالح.'); return }
    if (typeof navigator.share !== 'function') {
      try {
        await copyText(links.copyText)
        setCopied(true)
        setShareStatus('قائمة مشاركة الجهاز غير متاحة؛ تم نسخ الرابط لتشاركه يدويًا.')
      } catch {
        setCopied(false)
        setShareStatus('قائمة مشاركة الجهاز غير متاحة والنسخ لم ينجح. انسخ الرابط يدويًا.')
      }
      return
    }
    try {
      await navigator.share({ title: links.title, text: 'اكتشف ' + links.title + ' على EAH', url: links.url })
      setShareStatus('تم فتح قائمة المشاركة على جهازك.')
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return
      setShareStatus('تعذرت مشاركة الرابط من الجهاز. جرّب قناة مشاركة مباشرة.')
    }
  }

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div ref={dialogRef} className={styles.modal} onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true" aria-label={'مشاركة ' + title}>
        <header className={styles.header}>
          <div className={styles.headingBrand}>
            <Logo size="xs" variant="compact" href={null} />
            <h2 className={styles.title}>شارك {title}</h2>
          </div>
          <button type="button" className={styles.close} onClick={onClose} aria-label="إغلاق"><CloseIcon size={18} /></button>
        </header>
        <div className={styles.tabs}>
          <button type="button" className={tab === 'share' ? styles.tabActive : styles.tab} onClick={() => setTab('share')}><ShareIcon size={14} /><span>شارك</span></button>
          <button type="button" className={tab === 'qr' ? styles.tabActive : styles.tab} onClick={() => setTab('qr')}><span>الرمز</span></button>
        </div>
        {tab === 'share' && (
          <>
            <div className={styles.shareGrid}>
              <button type="button" className={styles.nativeShare} onClick={() => void handleNativeShare()}><ShareIcon size={18} /><span>مشاركة عبر التطبيقات</span></button>
              {links && <a href={links.whatsapp} target="_blank" rel="noopener noreferrer" className={styles.shareBtn + ' ' + styles.whatsapp}><WhatsAppIcon size={20} /><span>واتساب</span></a>}
              {links && <a href={links.facebook} target="_blank" rel="noopener noreferrer" className={styles.shareBtn + ' ' + styles.facebook}><FacebookIcon size={20} /><span>فيسبوك</span></a>}
              {links && <a href={links.telegram} target="_blank" rel="noopener noreferrer" className={styles.shareBtn + ' ' + styles.telegram}><SendIcon size={20} /><span>تيليجرام</span></a>}
              {links && <a href={links.x} target="_blank" rel="noopener noreferrer" className={styles.shareBtn + ' ' + styles.twitter}><XIcon size={20} /><span>X</span></a>}
              <button type="button" className={styles.shareBtn + ' ' + styles.instagram} onClick={() => void handleCopy('instagram')}><InstagramIcon size={20} /><span>إنستجرام · نسخ</span></button>
              <button type="button" className={styles.shareBtn + ' ' + styles.tiktok} onClick={() => void handleCopy('tiktok')}><TikTokIcon size={20} /><span>تيك توك · نسخ</span></button>
              <button type="button" className={styles.shareBtn + ' ' + styles.copy} onClick={() => void handleCopy()}>{copied ? <CheckCircleIcon size={18} /> : <ShareIcon size={18} />}<span>{copied ? 'اتنسخ' : 'نسخ الرابط'}</span></button>
              <button type="button" className={styles.shareBtn + ' ' + styles.qrBtn} onClick={() => setTab('qr')}><QrCodeIcon size={20} /><span>الرمز</span></button>
            </div>
            <p className={styles.shareHint}>إنستجرام وتيك توك: استخدم مشاركة التطبيقات إن ظهر التطبيق في القائمة، أو الصق الرابط يدويًا. النشر المباشر يحتاج تكاملًا رسميًا مع المنصة.</p>
            {shareStatus && <p className={styles.shareStatus} role="status" aria-live="polite">{shareStatus}</p>}
          </>
        )}
        {tab === 'qr' && (
          <div className={styles.qrWrap}>
            <div className={styles.qrFrame}>
              {qrDataUrl ? (
                <div className={styles.qrCode}>
                  <img src={qrDataUrl} alt={'رمز الاستجابة السريعة لصفحة ' + title} className={styles.qrImg} width={280} height={280} />
                  <img src="/icon-256.png" alt="" aria-hidden="true" className={styles.qrBrandMark} width={48} height={48} />
                </div>
              ) : qrFailed ? <p className={styles.qrHint} role="alert">تعذر إنشاء الرمز. حاول مرة تانية.</p>
                : <p className={styles.qrHint} role="status">جارٍ تجهيز رمز الاستجابة السريعة…</p>}
            </div>
            <p className={styles.qrHint}>امسح الكود لفتح الصفحة مباشرة</p>
            {qrDataUrl && <a href={qrDataUrl} download="eah-qr.png" className={styles.downloadBtn}>تحميل الرمز</a>}
          </div>
        )}
      </div>
    </div>
  )
}
