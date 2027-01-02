import type { CheckStatus } from '@/lib/data/health-checks'

export type AdminHealthAlert = {
  title: string
  body: string
}

type HealthAlertGuide = {
  label: string
  meaning: string
  nextStep: string
}

const CHECK_GUIDES: Record<string, HealthAlertGuide> = {
  'db-connection': {
    label: 'اتصال قاعدة البيانات',
    meaning: 'تعذر إكمال اختبار الاتصال بقاعدة البيانات.',
    nextStep:
      'راجع حالة خدمة قاعدة البيانات والاتصال من لوحة مزود الخدمة. لا تغيّر مفاتيح البيئة من داخل التنبيه.',
  },
  'critical-tables': {
    label: 'توفر الجداول الأساسية',
    meaning: 'جدول أساسي غير متاح أو تعذر التحقق من إمكانية قراءته.',
    nextStep: 'راجع مخطط قاعدة البيانات وسجل التغييرات على بيئة QA مستقلة قبل التفكير في أي ترحيل.',
  },
  'critical-triggers': {
    label: 'المشغلات الأساسية',
    meaning: 'مشغل مطلوب غير موجود أو غير مفعل، أو تعذر التحقق من حالته.',
    nextStep: 'اطلب مراجعة تعريف المشغل واختباره على QA؛ لا تعطل مشغلات النظام يدويًا.',
  },
  'orphan-branches': {
    label: 'سلامة الفروع',
    meaning: 'هناك فروع غير مرتبطة بنشاط أو تعذر التحقق من العلاقة.',
    nextStep: 'راجع علاقة كل فرع بالنشاط قبل حذف أو تعديل أي سجل.',
  },
  'published-without-branch': {
    label: 'الفروع الأساسية للأنشطة المنشورة',
    meaning: 'هناك نشاط منشور بدون فرع أساسي، أو تعذر التحقق من جميع الأنشطة.',
    nextStep: 'افتح النشاط وراجع العنوان وبيانات الفرع قبل إنشاء فرع أساسي.',
  },
  'stale-orders': {
    label: 'الطلبات التي تنتظر ردًا',
    meaning: 'هناك طلبات مرسلة أو تمت مشاهدتها ولم تتحدث حالتها لأكثر من 24 ساعة، أو تعذر التحقق.',
    nextStep: 'راجع الطلب وتواصل مع صاحب النشاط لتحديد الحالة الصحيحة قبل إنهائه أو إلغائه.',
  },
  counts: {
    label: 'الإحصائيات التشغيلية',
    meaning: 'تعذر التحقق من واحد أو أكثر من إجماليات الأنشطة والطلبات والتقييمات.',
    nextStep: 'أعد الفحص، وإذا استمرت الحالة فراجع الاستعلام المتأثر على QA.',
  },
  'standing-system': {
    label: 'نظام الالتزام',
    meaning: 'فشل فحص وظيفة التحقق من أهلية التفاعل.',
    nextStep: 'راجع وظيفة الالتزام واختبار صلاحياتها على QA قبل أي تعديل.',
  },
  'autopilot-trigger': {
    label: 'التشغيل التلقائي',
    meaning: 'مشغل نظام الالتزام غير موجود أو غير مفعل، أو تعذر التحقق منه.',
    nextStep: 'راجع حالة المشغل وتعريفه على QA؛ لا توقف نظام الالتزام أو العقوبات تلقائيًا.',
  },
  'points-system': {
    label: 'نظام النقاط',
    meaning: 'تعذر التحقق من وظيفة قراءة رصيد النقاط.',
    nextStep: 'راجع وظيفة النقاط واختبارات اتساق الأرصدة على QA قبل أي تصحيح.',
  },
  'notifications-system': {
    label: 'نظام الإشعارات',
    meaning: 'جدول الإشعارات غير متاح أو تعذر التحقق من قراءته.',
    nextStep: 'راجع توفر الجدول وصلاحيات الخدمة على QA، ولا تغيّر صلاحيات الإنتاج من التنبيه.',
  },
  'feature-flags': {
    label: 'إعدادات الميزات',
    meaning: 'تعذر قراءة إعدادات الميزات؛ قد يستخدم التطبيق القيم الافتراضية.',
    nextStep: 'راجع مصدر الإعدادات والقيم الافتراضية قبل تفعيل أو تعطيل أي ميزة.',
  },
  'owner-uniqueness': {
    label: 'ارتباط مالكي الأنشطة',
    meaning: 'قد يوجد حساب مرتبط بأكثر من نشاط أو تعذر فحص علاقات الملكية.',
    nextStep:
      'راجع الملكية من لوحة الأنشطة واستخدم مسار ربط المالك المعتمد؛ لا تعدل owner_profile_id مباشرة.',
  },
}

const UNKNOWN_GUIDE: HealthAlertGuide = {
  label: 'أحد فحوصات النظام',
  meaning: 'ظهر فحص يحتاج مراجعة، لكن لا تتوفر له تعليمات ثابتة في التنبيه.',
  nextStep: 'افتح صحة النظام واقرأ نتيجة الفحص قبل اتخاذ أي إجراء.',
}

export function buildAdminHealthAlert(
  checkId: string,
  status: CheckStatus,
): AdminHealthAlert | null {
  if (status === 'ok') return null

  const guide = CHECK_GUIDES[checkId] ?? UNKNOWN_GUIDE
  const title =
    status === 'error' ? `مشكلة تشغيلية: ${guide.label}` : `مراجعة مطلوبة: ${guide.label}`
  const body = `الفحص الدوري رصد حالة في «${guide.label}».\nماذا تعني: ${guide.meaning}\nالخطوة الآمنة: ${guide.nextStep}\nلم يغيّر النظام أي بيانات. افتح صحة النظام لمراجعة النتيجة.`

  return { title, body }
}
