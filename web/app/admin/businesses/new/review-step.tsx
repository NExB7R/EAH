'use client'

import { hasUsableWhatsAppDestination } from '@/lib/data/contact-availability-utils'

import type { WizardData, OwnerOption } from './new-business-wizard'
import styles from './wizard.module.css'

const TYPE_LABEL: Record<string, string> = {
  restaurant: 'مطعم',
  pharmacy: 'صيدلية',
  delivery_office: 'توصيل',
  misc: 'أخرى',
}

type Props = {
  data: WizardData
  owners: OwnerOption[]
  ownerLoadError?: string | null
  ownerLinkAvailable: boolean
  goTo: (index: number) => void
}

function Item({
  label,
  value,
  empty,
  step,
  goTo,
}: {
  label: string
  value: string | null | undefined
  empty?: boolean
  step: number
  goTo: (i: number) => void
}) {
  return (
    <div className={styles.reviewItem}>
      <span className={styles.reviewLabel}>{label}</span>
      <span className={`${styles.reviewValue} ${empty ? styles.reviewEmpty : ''}`}>
        {empty ? '— غير محدد —' : value}
      </span>
      <button type="button" onClick={() => goTo(step)} className={styles.reviewEdit}>
        تعديل
      </button>
    </div>
  )
}

export default function ReviewStep({
  data,
  owners,
  ownerLoadError = null,
  ownerLinkAvailable,
  goTo,
}: Props) {
  const owner = ownerLinkAvailable
    ? owners.find((o) => o.id === data.owner_user_id)
    : undefined
  const needsTypeApproval =
    data.business_type === 'misc' && data.custom_business_type.trim().length > 0
  const hasWhatsAppContact = data.contacts.some(
    (contact) => contact.kind === 'whatsapp' && hasUsableWhatsAppDestination(contact.value),
  )
  const onlineOrdersEnabled = data.accepts_online_orders
  const publishStatus = needsTypeApproval
    ? 'هيتحفظ كمسودة — النوع المخصص قيد المراجعة'
    : 'هيتحفظ كمسودة — جاهز للتحرير والنشر'
  const draftSummary = ownerLoadError
    ? 'هيتحفظ كمسودة غير منشورة بدون مالك مرتبط؛ تعذر التحقق من حسابات الربط، ويمكن إعادة المحاولة قبل ربط أي حساب.'
    : !ownerLinkAvailable
      ? 'هيتحفظ كمسودة غير منشورة بدون مالك مرتبط. ربط حساب صاحب النشاط متوقف مؤقتًا لحماية دورة الاشتراكات، ويمكن استكماله بعد إتاحة المسار الآمن.'
      : needsTypeApproval
        ? `هيتحفظ كمسودة غير منشورة في فئة «أخرى» لحد اعتماد النوع المخصص. ${
            owner
              ? 'حساب صاحب النشاط هيرتبط بالنشاط.'
              : 'مش مطلوب ربط مالك الآن؛ تقدر تختاره لاحقًا من الإدارة.'
          }`
        : owner
          ? 'هيتحفظ كمسودة غير منشورة ويرتبط بحساب صاحب النشاط. استكمل الصور وساعات العمل ثم راجع النشر.'
          : 'هيتحفظ كمسودة غير منشورة بدون مالك مرتبط. رقم التواصل هو رقم النشاط، وتقدر تربط مستخدمًا موجودًا لاحقًا من الإدارة.'

  return (
    <div>
      <div className={styles.cardHead}>
        <h2 className={styles.cardTitle}>مراجعة نهائية</h2>
        <p className={styles.cardHint}>
          راجع البيانات — الحفظ هنا لا ينشر النشاط. سيظل مسودة حتى تستكمل الصور وساعات العمل وتؤكد النشر.
        </p>
      </div>

      <div className={styles.reviewGrid}>
        <Item
          label="النوع"
          value={TYPE_LABEL[data.business_type] ?? data.business_type}
          step={0}
          goTo={goTo}
        />
        <Item label="الاسم" value={data.name} step={0} goTo={goTo} />
        <Item label="العبارة التعريفية" value={data.hook} empty={!data.hook} step={0} goTo={goTo} />
        <Item label="المدينة" value={data.city} empty={!data.city} step={1} goTo={goTo} />
        <Item label="المنطقة / القرية" value={data.area} empty={!data.area} step={1} goTo={goTo} />
        <Item
          label="العنوان"
          value={data.address_text}
          empty={!data.address_text}
          step={1}
          goTo={goTo}
        />
        <Item
          label="أرقام التواصل"
          value={`${data.contacts.filter((c) => c.value.trim()).length} رقم`}
          empty={data.contacts.filter((c) => c.value.trim()).length === 0}
          step={1}
          goTo={goTo}
        />
        <Item
          label="حساب صاحب النشاط"
          value={
            ownerLoadError
              ? 'تعذر تحميل حسابات الربط'
              : ownerLinkAvailable
                ? owner?.display_name ?? null
                : 'ربط حساب صاحب النشاط متوقف مؤقتًا'
          }
          empty={!owner && ownerLinkAvailable && !ownerLoadError}
          step={2}
          goTo={goTo}
        />
        <Item label="حالة الحفظ" value={publishStatus} step={2} goTo={goTo} />
        <Item label="الحالة" value={data.is_open ? 'مفتوح الآن' : 'مغلق'} step={2} goTo={goTo} />
        <Item
          label="طلبات أونلاين داخل EAH"
          value={
            onlineOrdersEnabled
              ? ownerLoadError
                ? 'تم تحديدها مبدئيًا — يلزم التحقق من حساب صاحب النشاط قبل تشغيل الطلبات'
                : !ownerLinkAvailable
                  ? 'تم تحديدها مبدئيًا — يلزم تفعيل ربط حساب صاحب النشاط قبل تشغيل الطلبات'
                  : owner
                    ? 'تم تحديدها — التفعيل النهائي من إعدادات الطلبات'
                    : 'تم تحديدها — يلزم ربط حساب صاحب النشاط وإكمال إعدادات الطلبات'
              : 'غير مفعّلة'
          }
          step={2}
          goTo={goTo}
        />
        <Item
          label="واتساب للتواصل المباشر"
          value={
            hasWhatsAppContact
              ? 'رقم صالح متاح للتواصل'
              : 'لم يُضف رقم واتساب'
          }
          step={2}
          goTo={goTo}
        />
      </div>

      {data.description && (
        <div style={{ marginTop: '16px' }}>
          <div className={styles.reviewItem}>
            <span className={styles.reviewLabel}>الوصف</span>
            <span className={styles.reviewValue} style={{ fontWeight: 600, lineHeight: 1.6 }}>
              {data.description}
            </span>
            <button type="button" onClick={() => goTo(0)} className={styles.reviewEdit}>
              تعديل
            </button>
          </div>
        </div>
      )}

      <div style={{ marginTop: '20px' }} className={styles.draftBar}>
        <span>{draftSummary}</span>
      </div>
    </div>
  )
}
