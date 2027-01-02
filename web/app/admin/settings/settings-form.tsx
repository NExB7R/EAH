'use client'

import Link from 'next/link'
import { useState, useTransition } from 'react'
import {
  CheckCircleIcon,
  AlertIcon,
  SettingsIcon,
  GlobeIcon,
  PhoneIcon,
  BellIcon,
  ShieldCheckIcon,
  StoreIcon,
  CrownGoldIcon,
  SparklesIcon,
  ExternalLinkIcon,
} from '@/components/icons'
import ConfirmModal from '@/components/ui/confirm-modal'
import { SEASONAL_EDITION_LIST, type SeasonalEditionMode } from '@/lib/seasonal-edition'
import { saveSettings } from './actions'
import styles from './settings.module.css'

type Props = {
  initial: {
    site_name: string
    support_whatsapp: string
    support_facebook_url: string
    support_instagram_url: string
    support_telegram_url: string
    support_tiktok_url: string
    whatsapp_channel_url: string
    public_contacts_enabled: boolean
    announcement_banner: string
    seasonal_edition_mode: SeasonalEditionMode
    maintenance_mode: boolean
    new_signups_enabled: boolean
    featured_enabled: boolean
  }
}

type PendingToggle =
  { kind: 'maintenance'; next: boolean } | { kind: 'signups'; next: boolean } | null

export default function SettingsForm({ initial }: Props) {
  const [pending, startTransition] = useTransition()
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  // Controlled state for sensitive toggles and active seasonal mode.
  const [maintenance, setMaintenance] = useState(initial.maintenance_mode)
  const [signups, setSignups] = useState(initial.new_signups_enabled)
  const [seasonalMode, setSeasonalMode] = useState<SeasonalEditionMode>(
    initial.seasonal_edition_mode,
  )

  const [pendingToggle, setPendingToggle] = useState<PendingToggle>(null)

  const handleMaintenanceToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.checked
    if (next) {
      setPendingToggle({ kind: 'maintenance', next })
    } else {
      setMaintenance(false)
    }
  }

  const handleSignupsToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.checked
    if (!next) {
      setPendingToggle({ kind: 'signups', next })
    } else {
      setSignups(true)
    }
  }

  const confirmToggle = () => {
    if (!pendingToggle) return
    if (pendingToggle.kind === 'maintenance') setMaintenance(pendingToggle.next)
    if (pendingToggle.kind === 'signups') setSignups(pendingToggle.next)
    setPendingToggle(null)
  }

  const cancelToggle = () => setPendingToggle(null)

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    formData.set('maintenance_mode', maintenance ? 'on' : '')
    formData.set('new_signups_enabled', signups ? 'on' : '')
    formData.set('seasonal_edition_mode', seasonalMode)
    startTransition(async () => {
      const res = await saveSettings(formData)
      setMsg(
        res.ok ? { type: 'ok', text: 'تم حفظ الإعدادات بنجاح' } : { type: 'err', text: res.error },
      )
      setTimeout(() => setMsg(null), 3500)
    })
  }

  return (
    <>
      <form className={styles.form} onSubmit={onSubmit}>
        {/* عام */}
        <fieldset className={styles.section}>
          <legend className={styles.legend}>
            <GlobeIcon size={14} />
            <span>عام</span>
          </legend>

          <label className={styles.field}>
            <span className={styles.label}>اسم الموقع</span>
            <input
              className={styles.input}
              name="site_name"
              defaultValue={initial.site_name}
              maxLength={60}
              required
              dir="rtl"
            />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>
              بانر الإعلان <span className={styles.hint}>يظهر أعلى الموقع</span>
            </span>
            <input
              className={styles.input}
              name="announcement_banner"
              defaultValue={initial.announcement_banner}
              maxLength={200}
              placeholder="اتركه فاضي لإخفائه"
              dir="rtl"
            />
          </label>
        </fieldset>

        {/* المواسم المصرية */}
        <fieldset id="seasonal-editions" className={styles.section}>
          <legend className={styles.legend}>
            <SparklesIcon size={14} />
            <span>المواسم والهوية المصرية</span>
          </legend>

          <p className={styles.sectionNote}>
            اختر وضع عرض المواسم (رمضان، عيد الفطر، عيد الأضحى، الكريسماس ورأس السنة، شم النسيم،
            المولد النبوي، وموسم المدارس). تُحفظ القيمة في إعدادات المنصة وتُسجّل في سجل التدقيق.
          </p>

          <div className={styles.seasonModeGrid} role="radiogroup" aria-label="وضع المواسم المصرية">
            <label
              className={`${styles.seasonCard} ${seasonalMode === 'auto' ? styles.seasonCardActive : ''}`}
            >
              <input
                type="radio"
                name="seasonal_edition_mode"
                value="auto"
                checked={seasonalMode === 'auto'}
                onChange={() => setSeasonalMode('auto')}
                className={styles.seasonRadio}
              />
              <span
                className={styles.seasonDot}
                style={{ background: 'var(--purple-primary)' }}
                aria-hidden
              />
              <span className={styles.seasonInfo}>
                <strong>تلقائي (تقويم القاهرة)</strong>
                <small>يفعّل الموسم تلقائيًا حسب تاريخ مصر</small>
              </span>
            </label>

            <label
              className={`${styles.seasonCard} ${seasonalMode === 'off' ? styles.seasonCardActive : ''}`}
            >
              <input
                type="radio"
                name="seasonal_edition_mode"
                value="off"
                checked={seasonalMode === 'off'}
                onChange={() => setSeasonalMode('off')}
                className={styles.seasonRadio}
              />
              <span
                className={styles.seasonDot}
                style={{ background: 'var(--text-tertiary)' }}
                aria-hidden
              />
              <span className={styles.seasonInfo}>
                <strong>إيقاف المواسم</strong>
                <small>إظهار التصميم القياسي طوال الوقت</small>
              </span>
            </label>

            {SEASONAL_EDITION_LIST.map((season) => {
              const active = seasonalMode === season.id
              return (
                <div
                  key={season.id}
                  className={`${styles.seasonCard} ${active ? styles.seasonCardActive : ''}`}
                >
                  <label className={styles.seasonCardLabel}>
                    <input
                      type="radio"
                      name="seasonal_edition_mode"
                      value={season.id}
                      checked={active}
                      onChange={() => setSeasonalMode(season.id)}
                      className={styles.seasonRadio}
                    />
                    <span
                      className={styles.seasonDot}
                      style={{ background: season.accent }}
                      aria-hidden
                    />
                    <span className={styles.seasonInfo}>
                      <strong>{season.label}</strong>
                      <small>{season.dateHint}</small>
                    </span>
                  </label>
                  <Link
                    href={`/?season=${season.id}`}
                    className={styles.seasonPreviewLink}
                    title={`معاينة ${season.label}`}
                  >
                    <span>معاينة</span>
                    <ExternalLinkIcon size={12} />
                  </Link>
                </div>
              )
            })}
          </div>
        </fieldset>

        {/* التواصل */}
        <fieldset className={styles.section}>
          <legend className={styles.legend}>
            <PhoneIcon size={14} />
            <span>التواصل</span>
          </legend>

          <label className={styles.field}>
            <span className={styles.label}>رقم واتساب الدعم الرسمي</span>
            <input
              className={styles.input}
              name="support_whatsapp"
              type="tel"
              defaultValue={initial.support_whatsapp}
              maxLength={30}
              dir="ltr"
              placeholder="يُضاف بعد اعتماد الرقم"
            />
          </label>

          <div className={styles.row}>
            <label className={styles.field}>
              <span className={styles.label}>رابط فيسبوك الرسمي</span>
              <input
                className={styles.input}
                name="support_facebook_url"
                type="url"
                defaultValue={initial.support_facebook_url}
                maxLength={300}
                dir="ltr"
                placeholder="https://facebook.com/..."
              />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>رابط قناة واتساب الرسمية</span>
              <input
                className={styles.input}
                name="whatsapp_channel_url"
                type="url"
                defaultValue={initial.whatsapp_channel_url}
                maxLength={300}
                dir="ltr"
                placeholder="https://whatsapp.com/channel/..."
              />
            </label>
          </div>
          <div className={styles.row}>
            <label className={styles.field}>
              <span className={styles.label}>حساب إنستجرام الرسمي</span>
              <input
                className={styles.input}
                name="support_instagram_url"
                type="url"
                defaultValue={initial.support_instagram_url}
                maxLength={300}
                dir="ltr"
                placeholder="https://instagram.com/..."
              />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>قناة تيليجرام الرسمية</span>
              <input
                className={styles.input}
                name="support_telegram_url"
                type="url"
                defaultValue={initial.support_telegram_url}
                maxLength={300}
                dir="ltr"
                placeholder="https://t.me/..."
              />
            </label>
          </div>

          <div className={styles.row}>
            <label className={styles.field}>
              <span className={styles.label}>حساب تيك توك الرسمي</span>
              <input
                className={styles.input}
                name="support_tiktok_url"
                type="url"
                defaultValue={initial.support_tiktok_url}
                maxLength={300}
                dir="ltr"
                placeholder="https://tiktok.com/@..."
              />
            </label>
          </div>

          <label className={styles.toggle}>
            <input
              type="checkbox"
              name="public_contacts_enabled"
              defaultChecked={initial.public_contacts_enabled}
              className={styles.checkbox}
            />
            <span className={styles.toggleTrack} aria-hidden />
            <span className={styles.toggleBody}>
              <ShieldCheckIcon size={14} />
              <span>
                <strong>إظهار قنوات التواصل للزوار</strong>
                <small>
                  تظل القنوات مخفية حتى تفعيل هذا الخيار بعد اعتماد الروابط والأرقام الرسمية.
                </small>
              </span>
            </span>
          </label>
        </fieldset>

        {/* Feature Flags */}
        <fieldset className={styles.section}>
          <legend className={styles.legend}>
            <SettingsIcon size={14} />
            <span>التحكم السريع في التشغيل</span>
          </legend>

          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={maintenance}
              onChange={handleMaintenanceToggle}
              className={styles.checkbox}
            />
            <span className={styles.toggleTrack} aria-hidden />
            <span className={styles.toggleBody}>
              <ShieldCheckIcon size={14} />
              <span>
                <strong>وضع الصيانة</strong>
                <small>يوقف الموقع مؤقتًا للصيانة — يحتاج تأكيد</small>
              </span>
            </span>
          </label>

          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={signups}
              onChange={handleSignupsToggle}
              className={styles.checkbox}
            />
            <span className={styles.toggleTrack} aria-hidden />
            <span className={styles.toggleBody}>
              <StoreIcon size={14} />
              <span>
                <strong>تسجيل بدايات (المشاريع الجديدة)</strong>
                <small>السماح بتقديم أنشطة جديدة</small>
              </span>
            </span>
          </label>

          <label className={styles.toggle}>
            <input
              type="checkbox"
              name="featured_enabled"
              defaultChecked={initial.featured_enabled}
              className={styles.checkbox}
            />
            <span className={styles.toggleTrack} aria-hidden />
            <span className={styles.toggleBody}>
              <CrownGoldIcon size={14} />
              <span>
                <strong>نظام التمييز</strong>
                <small>إظهار الأنشطة المميزة في الصفحة الرئيسية</small>
              </span>
            </span>
          </label>
        </fieldset>

        {/* تنبيه */}
        <div className={styles.warning}>
          <BellIcon size={14} />
          <span>
            التعديلات الحساسة تُسجّل في سجل التدقيق. الصيانة وإيقاف التسجيل يحتاجان تأكيدًا إضافيًا.
          </span>
        </div>

        {msg && (
          <div
            className={`${styles.msg} ${msg.type === 'ok' ? styles.msgOk : styles.msgErr}`}
            role="status"
          >
            {msg.type === 'ok' ? <CheckCircleIcon size={14} /> : <AlertIcon size={14} />}
            <span>{msg.text}</span>
          </div>
        )}

        <div className={styles.actions}>
          <button type="submit" className={styles.submit} disabled={pending}>
            <SettingsIcon size={14} />
            <span>{pending ? 'جارٍ الحفظ…' : 'حفظ الإعدادات'}</span>
          </button>
        </div>
      </form>

      <ConfirmModal
        open={pendingToggle?.kind === 'maintenance'}
        title="تشغيل وضع الصيانة؟"
        message="هيوقف الموقع مؤقتًا — كل الزوار هيشوفوا 'الموقع تحت الصيانة'. متأكد؟"
        confirmLabel="تشغيل الصيانة"
        tone="danger"
        pending={pending}
        onConfirm={confirmToggle}
        onCancel={cancelToggle}
      />

      <ConfirmModal
        open={pendingToggle?.kind === 'signups'}
        title="إيقاف تسجيل الأنشطة الجديدة؟"
        message="هيوقف استقبال طلبات الأنشطة الجديدة. الأنشطة الحالية مش هتتأثر. متأكد؟"
        confirmLabel="إيقاف التسجيل"
        tone="warn"
        pending={pending}
        onConfirm={confirmToggle}
        onCancel={cancelToggle}
      />
    </>
  )
}
