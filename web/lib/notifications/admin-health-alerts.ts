import type { CheckStatus } from '@/lib/data/health-checks'

export type AdminHealthAlert = {
  title: string
  body: string
}

const CHECK_LABELS: Record<string, string> = {
  'db-connection': 'اتصال قاعدة البيانات',
  'critical-tables': 'توفر الجداول الأساسية',
  'critical-triggers': 'المشغلات الأساسية',
  'orphan-branches': 'سلامة الفروع',
  'published-without-branch': 'الفروع الأساسية للأنشطة المنشورة',
  'stale-orders': 'الطلبات التي تنتظر ردًا',
  counts: 'الإحصائيات التشغيلية',
  'standing-system': 'نظام الالتزام',
  'autopilot-trigger': 'التشغيل التلقائي',
  'points-system': 'نظام النقاط',
  'notifications-system': 'نظام الإشعارات',
  'feature-flags': 'إعدادات الميزات',
  'owner-uniqueness': 'ارتباط مالكي الأنشطة',
}

export function buildAdminHealthAlert(
  checkId: string,
  status: CheckStatus,
): AdminHealthAlert | null {
  if (status === 'ok') return null

  const label = CHECK_LABELS[checkId] ?? 'أحد فحوصات النظام'
  const title = status === 'error' ? `مشكلة تشغيلية: ${label}` : `مراجعة مطلوبة: ${label}`
  const body =
    status === 'error'
      ? `الفحص الدوري رصد مشكلة في «${label}». راجع صفحة صحة النظام لمعرفة التفاصيل والخطوة الآمنة التالية. لم ينفذ النظام أي تعديل تلقائي.`
      : `الفحص الدوري رصد حالة تحتاج مراجعة في «${label}». راجع صفحة صحة النظام للتفاصيل. لم ينفذ النظام أي تعديل تلقائي.`

  return { title, body }
}
