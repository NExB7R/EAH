'use client'

import { useEffect, useRef, useState } from 'react'
import {
  InstallIcon,
  CloseIcon,
  SparklesIcon,
  CheckIcon,
  ShareIcon,
  TargetIcon,
  LampIcon,
  BellIcon,
} from './icons'
import { getFocusWrapTarget } from '@/lib/a11y/focus-trap'
import { markInstallAccepted } from '@/lib/engagement'
import styles from './install-prompt.module.css'

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const KEY_DISMISSED_SOFT = 'eah-install-soft-dismiss'
const KEY_DISMISSED_HARD = 'eah-install-hard-dismiss'
const SOFT_COOLDOWN_MS = 3 * 60 * 1000

const BENEFITS = [
  {
    Icon: InstallIcon,
    title: 'أيقونة على شاشتك',
    desc: 'افتح EAH مباشرة من الشاشة الرئيسية',
  },
  {
    Icon: LampIcon,
    title: 'تجربة مستقلة',
    desc: 'استخدم المنصة في نافذة مخصصة بعيدًا عن تبويب المتصفح',
  },
  {
    Icon: BellIcon,
    title: 'إشعارات باختيارك',
    desc: 'فعّل التنبيهات من جهازك عندما تحتاج إليها',
  },
  {
    Icon: TargetIcon,
    title: 'موقعك بإذنك',
    desc: 'اكتشاف الأنشطة القريبة لا يستخدم موقعك إلا بعد موافقتك',
  },
]

function readInstallPreference(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function writeInstallPreference(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // Installation must remain available when browser storage is disabled.
  }
}

function isAppleMobileDevice(): boolean {
  const { userAgent, platform, maxTouchPoints } = window.navigator
  return (
    /iPad|iPhone|iPod/.test(userAgent) ||
    (platform === 'MacIntel' && maxTouchPoints > 1)
  )
}

function isStandaloneApp(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    Reflect.get(window.navigator, 'standalone') === true
  )
}

export default function InstallPrompt() {
  const [visible, setVisible] = useState(false)
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)
  const [isIOS, setIsIOS] = useState(false)
  const [canNativeInstall, setCanNativeInstall] = useState(false)
  const [installing, setInstalling] = useState(false)
  const [installError, setInstallError] = useState<string | null>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isStandaloneApp()) return

    const onPrompt = (event: Event) => {
      event.preventDefault()
      setDeferred(event as BeforeInstallPromptEvent)
      setCanNativeInstall(true)
    }

    const onInstalled = () => {
      markInstallAccepted()
      setDeferred(null)
      setCanNativeInstall(false)
      setInstalling(false)
      setInstallError(null)
      setVisible(false)
    }

    const onShow = () => {
      if (readInstallPreference(KEY_DISMISSED_HARD)) return

      const lastSoft = Number(readInstallPreference(KEY_DISMISSED_SOFT) ?? 0)
      if (Number.isFinite(lastSoft) && Date.now() - lastSoft < SOFT_COOLDOWN_MS) return

      setIsIOS(isAppleMobileDevice())
      setInstallError(null)
      setVisible(true)
    }

    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    window.addEventListener('eah:show-install', onShow)

    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
      window.removeEventListener('eah:show-install', onShow)
    }
  }, [])

  useEffect(() => {
    if (!visible) return

    const dialog = dialogRef.current
    const previouslyFocusedElement =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousBodyOverflow = document.body.style.overflow
    const getFocusableElements = () =>
      Array.from(
        dialog?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter((element) => element.getAttribute('aria-disabled') !== 'true')

    document.body.style.overflow = 'hidden'
    dialog?.querySelector<HTMLElement>('[data-dialog-initial-focus]')?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        writeInstallPreference(KEY_DISMISSED_SOFT, String(Date.now()))
        setVisible(false)
        return
      }

      if (event.key !== 'Tab') return

      const focusableElements = getFocusableElements()
      const activeElement =
        document.activeElement instanceof HTMLElement &&
        focusableElements.includes(document.activeElement)
          ? document.activeElement
          : null
      const focusIsOutsideDialog = !dialog?.contains(document.activeElement)
      const wrapTarget = getFocusWrapTarget(
        focusableElements,
        activeElement,
        event.shiftKey,
        focusIsOutsideDialog,
      )

      if (wrapTarget) {
        event.preventDefault()
        wrapTarget.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousBodyOverflow
      previouslyFocusedElement?.focus()
    }
  }, [visible])

  const dismissSoft = () => {
    writeInstallPreference(KEY_DISMISSED_SOFT, String(Date.now()))
    setVisible(false)
  }

  const dismissHard = () => {
    writeInstallPreference(KEY_DISMISSED_HARD, '1')
    setVisible(false)
  }

  const install = async () => {
    const pendingInstall = deferred
    if (!pendingInstall || installing) return

    // The browser's beforeinstallprompt event is single-use.
    setDeferred(null)
    setCanNativeInstall(false)
    setInstalling(true)
    setInstallError(null)

    try {
      await pendingInstall.prompt()
      const choice = await pendingInstall.userChoice
      if (choice.outcome === 'accepted') {
        markInstallAccepted()
        setVisible(false)
      } else {
        setInstallError('لم يكتمل التثبيت. يمكنك المحاولة لاحقًا من قائمة المتصفح.')
      }
    } catch {
      setInstallError('تعذر فتح نافذة التثبيت. حدّث الصفحة وحاول مرة أخرى.')
    } finally {
      setInstalling(false)
    }
  }

  if (!visible) return null

  return (
    <div className="eah-backdrop" onClick={dismissSoft}>
      <div
        ref={dialogRef}
        className={`eah-modal ${styles.modal}`}
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="eah-install-title"
        aria-describedby="eah-install-description"
        tabIndex={-1}
      >
        <button type="button" className="eah-close" onClick={dismissSoft} aria-label="إغلاق">
          <CloseIcon size={18} />
        </button>

        <div className={styles.hero}>
          <div className={styles.heroGlow} aria-hidden />
          <div className={styles.iconWrap}>
            <InstallIcon size={40} />
          </div>
          <span className={styles.badge}>
            <SparklesIcon size={12} /> موصى به
          </span>
        </div>

        <h2 id="eah-install-title" className={styles.title}>ثبّت EAH</h2>
        <p id="eah-install-description" className={styles.subtitle}>
          ثبّت EAH للوصول إليها من أيقونة على شاشتك الرئيسية.
        </p>

        {isIOS && !canNativeInstall ? (
          <div className={styles.iosSteps}>
            <div className={styles.iosStep}>
              <span className={styles.iosNum}>1</span>
              <div className={styles.iosBody}>
                <strong>افتح زر المشاركة</strong>
                <small>
                  في شريط المتصفح
                  <ShareIcon size={14} className={styles.shareIcon} />
                </small>
              </div>
            </div>
            <div className={styles.iosStep}>
              <span className={styles.iosNum}>2</span>
              <div className={styles.iosBody}>
                <strong>اختار «إضافة للشاشة الرئيسية»</strong>
                <small>هتلاقيه في القائمة اللي هتفتح</small>
              </div>
            </div>
            <div className={styles.iosStep}>
              <span className={styles.iosNum}>3</span>
              <div className={styles.iosBody}>
                <strong>اضغط «إضافة»</strong>
                <small>هتظهر أيقونة EAH على شاشتك</small>
              </div>
            </div>
          </div>
        ) : (
          <ul className={styles.benefits}>
            {BENEFITS.map((benefit) => (
              <li key={benefit.title} className={styles.benefit}>
                <span className={styles.benefitIcon}>
                  <benefit.Icon size={16} />
                </span>
                <div className={styles.benefitBody}>
                  <strong className={styles.benefitTitle}>{benefit.title}</strong>
                  <small className={styles.benefitDesc}>{benefit.desc}</small>
                </div>
                <span className={styles.checkIcon} aria-hidden="true">
                  <CheckIcon size={12} />
                </span>
              </li>
            ))}
          </ul>
        )}

        {installError && <p className={styles.installError} role="alert">{installError}</p>}

        <div className={styles.actions}>
          {canNativeInstall && deferred ? (
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={install}
              disabled={installing}
              aria-busy={installing}
              data-dialog-initial-focus
            >
              <InstallIcon size={16} />
              <span>{installing ? 'جاري فتح التثبيت…' : 'ثبّت الآن'}</span>
            </button>
          ) : (
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={dismissSoft}
              data-dialog-initial-focus
            >
              <span>تمام، فهمت</span>
            </button>
          )}
          <button type="button" className={styles.secondaryBtn} onClick={dismissHard}>
            متظهرهاش تاني
          </button>
        </div>
      </div>
    </div>
  )
}
