import { isQaFixtureBusinessSlug } from './published-business-pool'

export type HealthBusinessReference = {
  id: string
  slug?: unknown
}

const HEALTH_CHECK_NEXT_STEPS: Record<string, string> = {
  'db-connection':
    'تحقق من حالة خدمة قاعدة البيانات واتصال المنصة بها. لا تغيّر كلمات المرور أو مفاتيح الاتصال من هذه الشاشة.',
  'critical-tables':
    'قارن الجداول الأساسية بملفات تحديث قاعدة البيانات المعتمدة. لا تنشئ أو تحذف جداول يدويًا.',
  'critical-triggers':
    'راجع تعريفات آليات التحديث التلقائي وسجل التغييرات. لا تفعّل أو تعطّل أي آلية يدويًا قبل اختبارها.',
  'orphan-branches':
    'راجع كل فرع وتأكد من النشاط الذي يتبعه. لا تحذف السجل؛ صحّح العلاقة بعد التأكد من مصدر البيانات.',
  'published-without-branch':
    'راجع عنوان النشاط ومنطقته وحدد الفرع الأساسي الصحيح قبل إنشائه. لا نستخدم عنوانًا افتراضيًا قد يكون غير دقيق.',
  'stale-orders':
    'راجع الطلب مع صاحبه وصاحب النشاط وسياسة مدة الاستجابة قبل تغيير حالته. مرور 24 ساعة وحده لا يعني أن الطلب انتهى.',
  counts:
    'بعض الأرقام لم تكتمل. تحقق من استجابة قاعدة البيانات وصلاحيات القراءة، ثم أعد الفحص.',
  'standing-system':
    'تحقق من وظيفة نظام الالتزام وصلاحيات تشغيلها، ثم اختبرها في بيئة QA قبل أي تغيير.',
  'autopilot-trigger':
    'راجع إعدادات العقوبات التلقائية وسبب تعذر قراءة حالتها. لا تغيّر إعداد العقوبات قبل مراجعة أثره.',
  'points-system':
    'راجع وظيفة النقاط وصلاحياتها وسجل الأخطاء. لا تعدّل أرصدة المستخدمين يدويًا.',
  'notifications-system':
    'تحقق من قاعدة الإشعارات وخدمة الإرسال، ثم اختبر الإرسال في QA قبل إصلاحه.',
  'feature-flags':
    'تحقق من توافر إعدادات المزايا. ستظل القيم الافتراضية مستخدمة عند تعذر القراءة؛ لا تغيّرها عشوائيًا.',
  'owner-uniqueness':
    'راجع ملكية الأنشطة والحسابات المتأثرة قبل أي تعديل. لا تنقل ملكية أو تدمج بيانات تلقائيًا.',
  'health-check-runner':
    'راجع سجل تشغيل الفحص نفسه، ثم أعد المحاولة. إذا تكرر التعذر، يحتاج الأمر إلى مراجعة تقنية.',
}

export function getHealthCheckNextStep(checkId: string): string {
  return (
    HEALTH_CHECK_NEXT_STEPS[checkId] ??
    'لم نستطع تحديد خطوة آمنة تلقائيًا. احتفظ بالتقرير واطلب مراجعة المسؤول التقني قبل تغيير أي بيانات.'
  )
}

export function isOperationalHealthBusinessSlug(slug: unknown): boolean {
  if (typeof slug !== 'string') return true
  return !slug.toLowerCase().startsWith('demo-') && !isQaFixtureBusinessSlug(slug)
}

export function getBusinessIdsMissingPrimaryBranch(
  businesses: readonly HealthBusinessReference[],
  primaryBusinessIds: readonly (string | null)[],
): string[] {
  const primaryIds = new Set(primaryBusinessIds.filter((id): id is string => typeof id === 'string'))
  return businesses
    .filter((business) => isOperationalHealthBusinessSlug(business.slug) && !primaryIds.has(business.id))
    .map((business) => business.id)
}

/**
 * Health findings are advisory only. Data-changing actions stay disabled until
 * they have a reversible dry-run, a reviewed transaction boundary and an
 * audit record whose persistence is verified before the mutation.
 */
export function canOfferHealthRepair(_check: {
  id: string
  status?: string
  fixable?: boolean
}): boolean {
  return false
}
