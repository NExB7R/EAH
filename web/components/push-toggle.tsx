'use client'

import { useEffect, useState, useTransition } from 'react'
import { BellIcon, CheckCircleIcon, AlertIcon } from './icons'
import {
  getPushStatus,
  subscribeToPush,
  unsubscribeFromPush,
  type PushStatus,
} from '@/lib/push/client'
import styles from './push-toggle.module.css'

export default function PushToggle() {
  const [status, setStatus] = useState<PushStatus>('default')
  const [msg, setMsg] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  useEffect(() => {
    getPushStatus().then(setStatus)
  }, [])

  const handleEnable = () => {
    startTransition(async () => {
      const res = await subscribeToPush()
      if (res.ok) {
        setStatus('subscribed')
        setMsg('تم تفعيل الإشعارات')
      } else {
        setStatus(res.blocked ? 'blocked-provider' : await getPushStatus())
        setMsg(res.error)
      }
    })
  }

  const handleDisable = () => {
    startTransition(async () => {
      const res = await unsubscribeFromPush()
      if (res.ok) {
        setStatus('default')
        setMsg('تم إيقاف الإشعارات')
      } else {
        setMsg(res.error)
      }
    })
  }

  if (status === 'unsupported') {
    return (
      <div className={styles.card}>
        <span className={styles.icon}>
          <AlertIcon size={20} />
        </span>
        <div className={styles.body}>
          <h4 className={styles.title}>الإشعارات الفورية</h4>
          <p className={styles.desc}>متصفحك مش بيدعم الإشعارات</p>
        </div>
      </div>
    )
  }

  if (status === 'denied') {
    return (
      <div className={styles.card}>
        <span className={styles.iconDanger}>
          <AlertIcon size={20} />
        </span>
        <div className={styles.body}>
          <h4 className={styles.title}>الإشعارات مقفولة</h4>
          <p className={styles.desc}>فعّلها من إعدادات المتصفح عشان توصلك العروض</p>
        </div>
      </div>
    )
  }

  if (status === 'blocked-provider') {
    return (
      <div className={styles.card}>
        <span className={styles.iconDanger}>
          <AlertIcon size={20} />
        </span>
        <div className={styles.body}>
          <h4 className={styles.title}>إشعارات المتصفح متوقفة</h4>
          <p className={styles.desc}>
            خدمة الإشعارات في هذا المتصفح تعتمد على Google FCM. لن ترسل EAH إشعارات عبرها؛
            إشعارات حسابك داخل المنصة تظل متاحة.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDisable}
          disabled={pending}
          className={`${styles.btn} ${styles.btnOff}`}
        >
          {pending ? '…' : 'إزالة الاشتراك'}
        </button>
      </div>
    )
  }

  const isOn = status === 'subscribed'

  return (
    <div className={`${styles.card} ${isOn ? styles.cardOn : ''}`}>
      <span className={styles.icon}>
        {isOn ? <CheckCircleIcon size={20} /> : <BellIcon size={20} />}
      </span>
      <div className={styles.body}>
        <h4 className={styles.title}>الإشعارات الفورية</h4>
        <p className={styles.desc}>
          {isOn
            ? 'هتوصلك إشعارات العروض والطلبات والتقييمات'
            : 'فعّلها في المتصفحات التي توفر خدمة Push غير تابعة لـGoogle'}
        </p>
        {msg && <p className={styles.msg}>{msg}</p>}
      </div>
      <button
        type="button"
        onClick={isOn ? handleDisable : handleEnable}
        disabled={pending}
        className={`${styles.btn} ${isOn ? styles.btnOff : ''}`}
      >
        {pending ? '…' : isOn ? 'إيقاف' : 'تفعيل'}
      </button>
    </div>
  )
}
