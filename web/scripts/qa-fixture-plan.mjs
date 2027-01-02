import { buildFixtureSlug } from './qa-fixture-policy.mjs'

export function buildQaAuthIdentity(phone) {
  if (typeof phone !== 'string' || !/^01[0125][0-9]{8}$/.test(phone)) {
    throw new Error('QA login phone must be a valid-format Egyptian mobile number.')
  }
  const phoneE164 = '+20' + phone.slice(1)
  return {
    phone,
    phoneE164,
    email: phoneE164 + '@auth.eah.invalid',
  }
}

export function matchesExistingSuperAdminIdentity({
  profilePhone,
  profilePhoneE164,
  authEmail,
  expectedIdentity,
  phoneRegistered,
}) {
  if (phoneRegistered !== true || !expectedIdentity) return false
  const phoneMatches = [profilePhone, profilePhoneE164].some(
    (value) => value === expectedIdentity.phone || value === expectedIdentity.phoneE164,
  )
  return phoneMatches && authEmail === expectedIdentity.email
}

export function getAnonymousBusinessReadGuardReason(result) {
  if (!result || typeof result !== 'object') return 'invalid_result'
  if (result.error) {
    const isExpectedPermissionDenied =
      result.error.code === '42501' &&
      /permission denied for (?:table|relation) businesses/i.test(
        String(result.error.message ?? ''),
      )
    return isExpectedPermissionDenied ? null : 'read_failed'
  }
  if (result.data) return 'qa_business_visible'
  return null
}

export function getOwnerLinkSubscriptionGuardReason(subscriptions) {
  if (!Array.isArray(subscriptions)) return 'invalid_subscription_result'
  if (subscriptions.length > 0) return 'auto_subscription_detected'
  return null
}

export function getBasicPlanSkipReason(plan) {
  if (!plan) return 'plan_missing'
  if (plan.code !== 'basic') return 'wrong_plan'
  if (plan.is_active !== true) return 'plan_inactive'
  if (Number(plan.price_egp) !== 0) return 'plan_not_free'
  if (!Number.isInteger(plan.duration_days) || plan.duration_days < 1) return 'invalid_duration'
  return null
}

export function getTrialPlanSkipReason(plan) {
  if (!plan) return 'plan_missing'
  if (plan.code !== 'featured_monthly') return 'wrong_plan'
  if (plan.is_active !== true) return 'plan_inactive'
  if (!Number.isFinite(Number(plan.price_egp)) || Number(plan.price_egp) <= 0)
    return 'plan_not_paid'
  if (!Number.isInteger(plan.trial_days) || plan.trial_days < 1 || plan.trial_days > 365)
    return 'invalid_trial_duration'
  if (!Array.isArray(plan.features) || !plan.features.includes('offers_gallery'))
    return 'offers_feature_missing'
  return null
}

export function isAtomicSubscriptionRuntimeMarkerReady(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  return value.enabled === true && Number(value.atomic_rpc_version) === 3
}

export function parseTrialRpcResult(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return { ok: false, reason: 'invalid_response' }
  }
  if (
    value.ok !== true ||
    typeof value.subscription_id !== 'string' ||
    !value.subscription_id.trim()
  ) {
    return { ok: false, reason: 'rpc_rejected' }
  }
  return {
    ok: true,
    subscriptionId: value.subscription_id,
    expiresAt: typeof value.expires_at === 'string' ? value.expires_at : null,
    days: Number.isInteger(value.days) && value.days > 0 ? value.days : null,
  }
}

export const QA_ACCOUNT_DEFINITIONS = Object.freeze([
  { key: 'customer', role: 'customer', name: 'مستخدم اختبار EAH' },
  { key: 'merchant_owner', role: 'merchant', name: 'صاحب نشاط اختبار EAH — مالك' },
  { key: 'merchant_outsider', role: 'merchant', name: 'صاحب نشاط اختبار EAH — غير مالك' },
])

export const QA_BUSINESS_DEFINITIONS = Object.freeze([
  {
    key: 'admin-ownerless-draft',
    suffix: 'admin-ownerless-draft',
    name: 'نشاط أدمن تجريبي — مسودة بلا مالك',
    businessType: 'misc',
    ownerKey: null,
    published: false,
    isOpen: true,
    acceptsOrders: false,
    whatsapp: null,
    ordersEnabled: false,
  },
  {
    key: 'admin-ownerless-public',
    suffix: 'admin-ownerless-public',
    name: 'نشاط أدمن تجريبي — منشور بلا مالك',
    businessType: 'misc',
    ownerKey: null,
    published: true,
    isOpen: true,
    acceptsOrders: false,
    whatsapp: null,
    ordersEnabled: false,
  },
  {
    key: 'merchant-owner-public',
    suffix: 'merchant-owner-public',
    name: 'نشاط تجريبي لصاحب النشاط — مالك',
    businessType: 'restaurant',
    ownerKey: 'merchant_owner',
    published: true,
    isOpen: true,
    acceptsOrders: true,
    whatsapp: '+12025550101',
    ordersEnabled: true,
  },
  {
    key: 'merchant-outsider-public',
    suffix: 'merchant-outsider-public',
    name: 'نشاط تجريبي لصاحب النشاط — حساب آخر',
    businessType: 'pharmacy',
    ownerKey: 'merchant_outsider',
    published: true,
    isOpen: false,
    acceptsOrders: false,
    whatsapp: null,
    ordersEnabled: false,
  },
])

export function buildQaFixturePlan(batchCode, accountIds) {
  if (!accountIds || typeof accountIds !== 'object') throw new Error('QA account IDs are required.')
  for (const definition of QA_ACCOUNT_DEFINITIONS) {
    if (typeof accountIds[definition.key] !== 'string' || !accountIds[definition.key].trim()) {
      throw new Error('Missing QA account id: ' + definition.key)
    }
  }

  const businesses = QA_BUSINESS_DEFINITIONS.map((definition) => ({
    ...definition,
    slug: buildFixtureSlug(batchCode, definition.suffix, definition.published),
    ownerId: definition.ownerKey ? accountIds[definition.ownerKey] : null,
  }))

  const branches = businesses.map((business) => ({
    key: 'branch-primary:' + business.key,
    businessKey: business.key,
    name: 'الفرع الرئيسي — ' + business.name,
    area: 'شبين القناطر',
    addressText: 'عنوان اختباري — لا يتعامل معه أحد',
    isPrimary: true,
    isActive: true,
    sortOrder: 0,
    workingHours: {},
    phone: business.key === 'merchant-owner-public' ? '+12025550103' : null,
    whatsapp: business.whatsapp,
  }))

  branches.push(
    {
      key: 'branch-secondary:merchant-owner-public',
      businessKey: 'merchant-owner-public',
      name: 'فرع ثانٍ تجريبي — نشط',
      area: 'شبين القناطر',
      addressText: 'عنوان فرع اختباري — لا يتعامل معه أحد',
      isPrimary: false,
      isActive: true,
      sortOrder: 1,
      workingHours: {},
      whatsapp: null,
    },
    {
      key: 'branch-inactive:merchant-outsider-public',
      businessKey: 'merchant-outsider-public',
      name: 'فرع تجريبي — غير نشط',
      area: 'شبين القناطر',
      addressText: 'عنوان فرع اختباري — غير نشط',
      isPrimary: false,
      isActive: false,
      sortOrder: 1,
      workingHours: {},
      whatsapp: null,
    },
  )

  const orderSettings = businesses
    .filter((business) => business.ownerKey)
    .map((business) => ({
      key: 'order-settings:' + business.key,
      businessKey: business.key,
      enabled: business.ordersEnabled,
      deadlineMinutes: 60,
      deliveryEtaMinutes: 120,
      offlineMode: false,
      autoAccept: false,
    }))

  const contacts = [
    {
      key: 'contact-website',
      businessKey: 'merchant-owner-public',
      methodType: 'website',
      value: 'https://example.invalid/eah/' + batchCode + '/website',
      label: 'موقع تجريبي — غير متصل بخدمة حقيقية',
      isPrimary: true,
      isPublic: true,
      sortOrder: 0,
    },
    {
      key: 'contact-facebook',
      businessKey: 'merchant-owner-public',
      methodType: 'facebook',
      value: 'https://example.invalid/eah/' + batchCode + '/facebook',
      label: 'صفحة تجريبية — غير متصلة بخدمة حقيقية',
      isPrimary: false,
      isPublic: true,
      sortOrder: 1,
    },
    {
      key: 'contact-instagram',
      businessKey: 'merchant-owner-public',
      methodType: 'instagram',
      value: 'https://example.invalid/eah/' + batchCode + '/instagram',
      label: 'حساب تجريبي — غير متصل بخدمة حقيقية',
      isPrimary: false,
      isPublic: true,
      sortOrder: 2,
    },
    {
      key: 'contact-private-phone',
      businessKey: 'merchant-owner-public',
      methodType: 'phone',
      value: '+12025550104',
      label: 'هاتف اختبار خاص — لا يظهر للعامة',
      isPrimary: true,
      isPublic: false,
      sortOrder: 3,
    },
    {
      key: 'contact-private-whatsapp',
      businessKey: 'merchant-owner-public',
      methodType: 'whatsapp',
      value: '+12025550105',
      label: 'واتساب اختبار خاص — لا يرسل رسائل',
      isPrimary: false,
      isPublic: false,
      sortOrder: 4,
    },
  ]

  const locations = [
    {
      key: 'location-owner-town-center',
      businessKey: 'merchant-owner-public',
      addressText: 'نقطة مركزية تجريبية — شبين القناطر — ليست عنوان نشاط حقيقي',
      latitude: 30.31269,
      longitude: 31.32018,
      isPrimary: true,
    },
  ]

  const offers = [
    {
      key: 'offer-active',
      businessKey: 'merchant-owner-public',
      title: 'عرض اختبار EAH — منشور وساري',
      description: 'عرض اصطناعي لاختبار بطاقة العرض وتاريخ الصلاحية.',
      price: 75,
      startOffsetDays: -1,
      endOffsetDays: 7,
      published: true,
    },
    {
      key: 'offer-draft',
      businessKey: 'merchant-owner-public',
      title: 'عرض اختبار EAH — مسودة',
      description: 'عرض اصطناعي غير منشور لاختبار حالة المسودة.',
      price: 50,
      startOffsetDays: 1,
      endOffsetDays: 10,
      published: false,
    },
    {
      key: 'offer-expired',
      businessKey: 'merchant-owner-public',
      title: 'عرض اختبار EAH — منتهي',
      description: 'عرض اصطناعي منتهي لاختبار عدم ظهوره كعرض ساري.',
      price: 40,
      startOffsetDays: -30,
      endOffsetDays: -1,
      published: true,
    },
  ]

  const orders = [
    {
      key: 'order-customer-sent',
      businessKey: 'merchant-owner-public',
      customerKey: 'customer',
      orderCode: 'E2E-' + batchCode.toUpperCase() + '-01',
      customerName: 'مستخدم اختبار EAH',
      customerPhone: '+12025550102',
      customerArea: 'شبين القناطر',
      customerAddress: 'عنوان اختباري — لا تتعامل معه',
      items: 'طلب اختباري — وجبة واحدة',
      notes: 'بيانات اصطناعية للاختبار فقط. لا تنفذ الطلب ولا تتواصل مع أي شخص.',
      paymentMethod: 'cash',
      status: 'sent',
      deadlineMinutes: 60,
      expectedDeliveryMinutes: 120,
    },
  ]

  const comments = [
    {
      key: 'comment-root',
      businessKey: 'merchant-owner-public',
      authorKey: 'customer',
      parentKey: null,
      content: 'تعليق تجريبي رئيسي لاختبار ظهور النقاش وترتيب الردود.',
    },
    {
      key: 'comment-reply',
      businessKey: 'merchant-owner-public',
      authorKey: 'merchant_owner',
      parentKey: 'comment-root',
      content: 'رد تجريبي من صاحب النشاط لاختبار الرد على تعليق المستخدم.',
    },
  ]

  const commentThreadFollows = [
    { key: 'thread-follow-customer', commentKey: 'comment-root', userKey: 'customer' },
    { key: 'thread-follow-merchant', commentKey: 'comment-root', userKey: 'merchant_owner' },
  ]

  const commentLikes = [
    { key: 'comment-like-outsider', commentKey: 'comment-root', userKey: 'merchant_outsider' },
  ]

  const media = [
    {
      key: 'media-owner-logo',
      businessKey: 'merchant-owner-public',
      mediaType: 'logo',
      storagePath: '/qa/eah-qa-restaurant.svg',
      altText: 'شعار تجريبي — نشاط مطعم',
      sortOrder: 0,
    },
    {
      key: 'media-owner-cover',
      businessKey: 'merchant-owner-public',
      mediaType: 'cover',
      storagePath: '/qa/eah-qa-delivery.svg',
      altText: 'غلاف تجريبي — نشاط مطعم',
      sortOrder: 0,
    },
    {
      key: 'media-owner-gallery',
      businessKey: 'merchant-owner-public',
      mediaType: 'gallery',
      storagePath: '/qa/eah-qa-misc.svg',
      altText: 'صورة معرض تجريبية',
      sortOrder: 1,
    },
    {
      key: 'media-owner-menu',
      businessKey: 'merchant-owner-public',
      mediaType: 'menu',
      storagePath: '/qa/eah-qa-menu.svg',
      altText: 'قائمة تجريبية — ليست قائمة بيع حقيقية',
      sortOrder: 1,
    },
    {
      key: 'media-outsider-logo',
      businessKey: 'merchant-outsider-public',
      mediaType: 'logo',
      storagePath: '/qa/eah-qa-pharmacy.svg',
      altText: 'شعار تجريبي — نشاط صيدلية',
      sortOrder: 0,
    },
  ]

  const activities = [
    {
      key: 'activity-buyer-favorite-owner',
      businessKey: 'merchant-owner-public',
      userKey: 'customer',
      activityType: 'favorite',
    },
    {
      key: 'activity-buyer-follow-owner',
      businessKey: 'merchant-owner-public',
      userKey: 'customer',
      activityType: 'follow',
    },
    {
      key: 'activity-outsider-favorite-ownerless',
      businessKey: 'admin-ownerless-public',
      userKey: 'merchant_outsider',
      activityType: 'favorite',
    },
  ]

  const announcements = [
    {
      key: 'announcement-disabled-active-window',
      title: 'تنبيه QA غير نشط — كان موعده ساريًا',
      body: 'سجل إداري اصطناعي غير نشط؛ لا يظهر للزوار ولا يؤثر على الصفحة الرئيسية.',
      theme: 'purple',
      isActive: false,
      dismissible: true,
      linkUrl: '/explore',
      linkLabel: 'استكشف الأنشطة',
      startOffsetDays: -1,
      endOffsetDays: 7,
      createdByKey: 'super_admin',
    },
    {
      key: 'announcement-disabled',
      title: 'تنبيه تجريبي متوقف',
      body: 'هذا السجل غير نشط ولا يجب أن يظهر للزائر.',
      theme: 'gold',
      isActive: false,
      dismissible: true,
      linkUrl: null,
      linkLabel: null,
      startOffsetDays: -1,
      endOffsetDays: 7,
      createdByKey: 'super_admin',
    },
    {
      key: 'announcement-scheduled',
      title: 'تنبيه تجريبي مجدول',
      body: 'هذا السجل يبدأ غدًا ولا يجب أن يظهر قبل موعده.',
      theme: 'teal',
      isActive: false,
      dismissible: false,
      linkUrl: '/about',
      linkLabel: 'اعرف أكثر',
      startOffsetDays: 1,
      endOffsetDays: 8,
      createdByKey: 'super_admin',
    },
  ]

  const notifications = [
    {
      key: 'notification-merchant-follow',
      userKey: 'merchant_owner',
      type: 'follow_new',
      title: 'متابع جديد — إشعار تجريبي',
      body: 'مستخدم اختبار بدأ متابعة نشاطك التجريبي.',
      deepLink: '/businesses/eah-qa-test-' + batchCode + '-merchant-owner-public',
      readAt: null,
    },
    {
      key: 'notification-buyer-announcement',
      userKey: 'customer',
      type: 'announcement',
      title: 'إعلان تجريبي للمستخدم',
      body: 'إعلان اصطناعي لعرض حالة الإشعار غير المقروء.',
      deepLink: '/announcements',
      readAt: null,
    },
    {
      key: 'notification-buyer-read-order',
      userKey: 'customer',
      type: 'order_status',
      title: 'تحديث طلب تجريبي',
      body: 'إشعار مقروء لاختبار حالة read_at.',
      deepLink: '/account/orders',
      readAt: '2026-12-05T08:00:00.000Z',
    },
    {
      key: 'notification-merchant-order',
      userKey: 'merchant_owner',
      type: 'order_new',
      title: 'طلب اختبار جديد',
      body: 'طلب تجريبي بحالة مرسل — لا تتواصل مع صاحب الطلب.',
      deepLink: '/merchant/orders',
      readAt: null,
    },
  ]

  return {
    businesses,
    branches,
    orderSettings,
    offers,
    comments,
    commentThreadFollows,
    commentLikes,
    media,
    contacts,
    locations,
    orders,
    notifications,
    announcements,
    activities,
  }
}
