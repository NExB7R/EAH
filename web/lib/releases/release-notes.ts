export type ReleaseNoteStatus = 'preview' | 'published'
export const RELEASE_NOTE_CATEGORIES = ['feature', 'improvement', 'fix', 'removal'] as const
export type ReleaseNoteCategory = (typeof RELEASE_NOTE_CATEGORIES)[number]

export type ReleaseNote = {
  id: string
  version: string
  title: string
  summary: string
  highlights: readonly string[]
  category: ReleaseNoteCategory
  status: ReleaseNoteStatus
  releasedAt: string
}

/**
 * Source-controlled release history.
 * Draft/preview notes are visible only on non-Production builds.
 * Change a note to "published" only in the approved Production release PR.
 */
const RELEASE_NOTES: readonly ReleaseNote[] = [
  {
    id: 'account-updates-and-pwa-prompt',
    version: '1.0.1-qa.1',
    title: 'تجهيز سجل تحديثات EAH وتحديث التطبيق المثبّت',
    summary:
      'أضفنا مكانًا داخل حسابك لمتابعة الجديد في المنصة، وجهّزنا تنبيهًا يطلب موافقتك قبل تحديث نسخة التطبيق المثبّتة.',
    highlights: [
      'قسم واحد يجمع ملخصات المزايا والتحسينات والإصلاحات.',
      'تحديث التطبيق المثبّت أصبح ينتظر اختيارك بدل إعادة التحميل المفاجئة.',
      'إمكانية تأجيل التحديث ومتابعة استخدام النسخة الحالية.',
    ],
    category: 'feature',
    status: 'preview',
    releasedAt: '2026-12-24T12:00:00.000Z',
  },
]

/** Production users see only notes explicitly approved for a verified release. */
export function getReleaseNotes(vercelEnv: string | undefined = process.env.VERCEL_ENV) {
  const isProduction = vercelEnv === 'production' || (!vercelEnv && process.env.NODE_ENV === 'production')
  return RELEASE_NOTES.filter((note) => !isProduction || note.status === 'published')
    .slice()
    .sort((left, right) => right.releasedAt.localeCompare(left.releasedAt))
}
