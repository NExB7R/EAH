'use client'

import { isGoogleFcmEndpoint } from './provider-policy'

// ═══════════════════════════════════════════════════════════
// EAH — Push Notifications (Client)
// ═══════════════════════════════════════════════════════════

export function isPushSupported(): boolean {
  if (typeof window === 'undefined') return false
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
}

function urlBase64ToUint8Array(base64: string): Uint8Array {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4)
  const b64 = (base64 + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw = atob(b64)
  const out = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i)
  return out
}

async function registerSW(): Promise<ServiceWorkerRegistration> {
  const existing = await navigator.serviceWorker.getRegistration()
  if (existing) return existing
  return navigator.serviceWorker.register('/sw.js', { scope: '/' })
}

export type PushStatus =
  | 'unsupported'
  | 'default'
  | 'granted'
  | 'subscribed'
  | 'blocked-provider'
  | 'denied'

export async function getPushStatus(): Promise<PushStatus> {
  if (!isPushSupported()) return 'unsupported'
  if (Notification.permission !== 'granted') return Notification.permission

  try {
    const registration = await navigator.serviceWorker.getRegistration()
    const subscription = await registration?.pushManager.getSubscription()
    if (!subscription) return 'granted'
    return isGoogleFcmEndpoint(subscription.endpoint) ? 'blocked-provider' : 'subscribed'
  } catch {
    return 'granted'
  }
}

const GOOGLE_PUSH_BLOCKED_MESSAGE =
  'هذا المتصفح يسلّم إشعارات الويب عبر Google FCM؛ لذلك لن نرسل إشعارات EAH من خلاله. إشعاراتك داخل المنصة تظل متاحة.'

export async function subscribeToPush(): Promise<
  | { ok: true }
  | { ok: false; error: string; blocked?: boolean }
> {
  if (!isPushSupported()) return { ok: false, error: 'المتصفح لا يدعم الإشعارات' }

  const vapid = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
  if (!vapid) return { ok: false, error: 'إعدادات الإشعارات ناقصة' }

  const permission = await Notification.requestPermission()
  if (permission !== 'granted') return { ok: false, error: 'تم رفض الإذن' }

  try {
    const reg = await registerSW()
    await navigator.serviceWorker.ready

    const existingSub = await reg.pushManager.getSubscription()
    const sub =
      existingSub ??
      (await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapid) as BufferSource,
      }))

    if (isGoogleFcmEndpoint(sub.endpoint)) {
      await sub.unsubscribe().catch(() => false)
      if (existingSub) {
        await fetch('/api/push/unsubscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint: sub.endpoint }),
        }).catch(() => undefined)
      }
      return { ok: false, error: GOOGLE_PUSH_BLOCKED_MESSAGE, blocked: true }
    }

    const json = sub.toJSON()
    const res = await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        endpoint: json.endpoint,
        keys: json.keys,
      }),
    })

    if (!res.ok) return { ok: false, error: 'فشل الحفظ' }
    return { ok: true }
  } catch (err) {
    return { ok: false, error: 'تعذر إتمام إعداد الإشعارات. حاول مرة أخرى.' }
  }
}

export async function unsubscribeFromPush(): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!isPushSupported()) return { ok: false, error: 'غير مدعوم' }

  try {
    const reg = await navigator.serviceWorker.getRegistration()
    if (!reg) return { ok: true }

    const sub = await reg.pushManager.getSubscription()
    if (!sub) return { ok: true }

    const endpoint = sub.endpoint
    await sub.unsubscribe()

    await fetch('/api/push/unsubscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ endpoint }),
    })

    return { ok: true }
  } catch (err) {
    return { ok: false, error: 'تعذر إيقاف الإشعارات. حاول مرة أخرى.' }
  }
}
