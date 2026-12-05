import type { ErrorSeverity } from './errors'

export type AdminErrorAlert = {
  title: string
  body: string
  deepLink: string
}

export function buildAdminErrorAlert(severity: ErrorSeverity): AdminErrorAlert | null {
  if (severity === 'critical') {
    return {
      title: 'عطل حرج يحتاج مراجعتك',
      body: 'سجّل النظام عطلًا حرجًا. افتح صحة النظام لمراجعة التفاصيل والإجراء الآمن التالي.',
      deepLink: '/admin/health?severity=critical&resolved=unresolved',
    }
  }

  if (severity === 'high') {
    return {
      title: 'مشكلة مهمة تحتاج مراجعتك',
      body: 'سجّل النظام مشكلة مهمة. افتح صحة النظام لمراجعة التفاصيل والإجراء الآمن التالي.',
      deepLink: '/admin/health?severity=high&resolved=unresolved',
    }
  }

  return null
}
