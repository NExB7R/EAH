import type { ErrorSeverity } from './errors'

export type AdminErrorAlert = {
  title: string
  body: string
  deepLink: string
}

const ANALYSIS_GUIDANCE =
  'افتح الحادثة في صحة النظام، ثم اختر «تحليل وشرح الحل بالذكاء الاصطناعي» لمعرفة ما تثبته السجلات والخطوة الآمنة التالية. لم ينفّذ النظام أي تعديل تلقائي.'

export function buildAdminErrorAlert(severity: ErrorSeverity): AdminErrorAlert | null {
  if (severity === 'critical') {
    return {
      title: 'عطل حرج يحتاج مراجعتك',
      body: `سجّل النظام عطلًا حرجًا. ${ANALYSIS_GUIDANCE}`,
      deepLink: '/admin/health?severity=critical&resolved=unresolved',
    }
  }

  if (severity === 'high') {
    return {
      title: 'مشكلة مهمة تحتاج مراجعتك',
      body: `سجّل النظام مشكلة مهمة. ${ANALYSIS_GUIDANCE}`,
      deepLink: '/admin/health?severity=high&resolved=unresolved',
    }
  }

  return null
}
