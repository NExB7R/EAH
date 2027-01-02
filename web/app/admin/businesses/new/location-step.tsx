'use client'

import { MapPinIcon, PhoneIcon, CloseIcon } from '@/components/icons'
import type { WizardData, Contact, ContactKind } from './new-business-wizard'
import styles from './wizard.module.css'

const KIND_OPTIONS: { value: ContactKind; label: string }[] = [
  { value: 'phone', label: 'اتصال مباشر' },
  { value: 'whatsapp', label: 'واتساب' },
  { value: 'complaints', label: 'الشكاوى والاقتراحات' },
  { value: 'manager', label: 'المسئول الأول' },
  { value: 'shift_morning', label: 'شيفت صباحي' },
  { value: 'shift_evening', label: 'شيفت مسائي' },
  { value: 'additional', label: 'رقم إضافي' },
]

const MAX_CONTACTS = 15

function newContact(): Contact {
  return {
    tempId: `c${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    kind: 'phone',
    value: '',
    is_primary: false,
  }
}

type Props = {
  data: WizardData
  errors: Record<string, string>
  update: (patch: Partial<WizardData>) => void
  onNext?: () => void
}

export default function LocationStep({ data, errors, update, onNext }: Props) {
  return (
    <div>
      <div className={styles.cardHead}>
        <h2 className={styles.cardTitle}>الموقع والتواصل</h2>
        <p className={styles.cardHint}>
          أضف رقم تواصل خاص بالنشاط نفسه — مش رقم المالك الشخصي. ربط حساب صاحب النشاط اختياري ويمكن
          إتمامه لاحقًا. المنطقة والعنوان اختياريان لكنهما يساعدان الزوار.
        </p>
      </div>

      <div className={styles.fields}>
        <div className={styles.row}>
          <label className={styles.field}>
            <span className={styles.label}>
              <MapPinIcon size={12} /> المدينة
            </span>
            <input
              type="text"
              value={data.city}
              onChange={(e) => update({ city: e.target.value.slice(0, 60) })}
              className={styles.input}
              placeholder="شبين القناطر"
              maxLength={60}
              dir="rtl"
              enterKeyHint="next"
            />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>المنطقة / القرية</span>
            <input
              type="text"
              value={data.area}
              onChange={(e) => update({ area: e.target.value.slice(0, 60) })}
              className={styles.input}
              placeholder="مثال: المركز، الميدان، الكفر"
              maxLength={60}
              dir="rtl"
              enterKeyHint="next"
            />
          </label>
        </div>

        <label className={styles.field}>
          <span className={styles.label}>العنوان التفصيلي</span>
          <input
            type="text"
            value={data.address_text}
            onChange={(e) => update({ address_text: e.target.value.slice(0, 200) })}
            className={styles.input}
            placeholder="الشارع، رقم العقار، علامة مميزة (اختياري)"
            maxLength={200}
            dir="rtl"
          />
        </label>

        <div className={styles.contactsBlock}>
          <div className={styles.contactsHeader}>
            <span className={styles.label}>
              <PhoneIcon size={12} /> أرقام التواصل <span className={styles.labelReq}>*</span>
            </span>
            <span className={styles.counter}>
              {data.contacts.length}/{MAX_CONTACTS}
            </span>
          </div>

          <div className={styles.contactsList}>
            {data.contacts.map((contact, index) => (
              <div key={contact.tempId} className={styles.contactRow}>
                <select
                  aria-label={`نوع وسيلة التواصل ${index + 1}`}
                  value={contact.kind}
                  onChange={(e) => {
                    const kind = e.target.value as ContactKind
                    const changedContacts = data.contacts.map((c) =>
                      c.tempId === contact.tempId
                        ? { ...c, kind, is_primary: kind === 'phone' && c.is_primary }
                        : c,
                    )
                    const hasPrimaryPhone = changedContacts.some(
                      (c) => c.kind === 'phone' && c.is_primary,
                    )
                    const firstPhone = changedContacts.find((c) => c.kind === 'phone')
                    update({
                      contacts:
                        !hasPrimaryPhone && firstPhone
                          ? changedContacts.map((c) =>
                              c.tempId === firstPhone.tempId ? { ...c, is_primary: true } : c,
                            )
                          : changedContacts,
                    })
                  }}
                  className={styles.contactKind}
                >
                  {KIND_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>

                <input
                  aria-label={`رقم التواصل ${index + 1}`}
                  type="tel"
                  inputMode="numeric"
                  value={contact.value}
                  onChange={(e) => {
                    const v = e.target.value.replace(/[^0-9]/g, '').slice(0, 11)
                    update({
                      contacts: data.contacts.map((c) =>
                        c.tempId === contact.tempId ? { ...c, value: v } : c,
                      ),
                    })
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      onNext?.()
                    }
                  }}
                  className={styles.contactInput}
                  placeholder="01xxxxxxxxx"
                  maxLength={11}
                  dir="ltr"
                  enterKeyHint="next"
                />

                {contact.kind === 'phone' && contact.is_primary && (
                  <span className={styles.primaryBadge}>أساسي</span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const remaining = data.contacts.filter((c) => c.tempId !== contact.tempId)
                    const removedPrimaryPhone = contact.kind === 'phone' && contact.is_primary
                    const promotedPhone = removedPrimaryPhone
                      ? remaining.find((c) => c.kind === 'phone')
                      : undefined
                    update({
                      contacts: promotedPhone
                        ? remaining.map((c) =>
                            c.tempId === promotedPhone.tempId ? { ...c, is_primary: true } : c,
                          )
                        : remaining,
                    })
                  }}
                  className={styles.contactRemove}
                  aria-label={`حذف رقم التواصل ${index + 1}`}
                >
                  <CloseIcon size={14} />
                </button>
              </div>
            ))}
          </div>

          {data.contacts.length < MAX_CONTACTS && (
            <button
              type="button"
              onClick={() => {
                update({ contacts: [...data.contacts, newContact()] })
              }}
              className={styles.addContactBtn}
            >
              + إضافة رقم آخر
            </button>
          )}

          {errors.contacts && <span className={styles.fieldError}>{errors.contacts}</span>}
        </div>

        <p className={styles.gpsHint}>
          💡 الإحداثيات (GPS) تقدر تضيفها بعد الإنشاء من صفحة النشاط.
        </p>
      </div>
    </div>
  )
}
