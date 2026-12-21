export const SEASONAL_EDITION_IDS = [
  'christmas-newyear-2027',
  'ramadan-2027',
  'eid-fitr-2027',
  'sham-nessim-2027',
  'eid-adha-2027',
  'mawlid-2027',
  'back-to-school-2027',
] as const

export type SeasonalEdition = (typeof SEASONAL_EDITION_IDS)[number]
export type SeasonalEditionMode = 'auto' | 'off' | SeasonalEdition

export type SeasonalEditionMeta = {
  id: SeasonalEdition
  label: string
  shortLabel: string
  eyebrow: string
  title: string
  description: string
  primaryCta: string
  secondaryCta: string
  accent: string
  startDate: string
  endDate: string
  dateHint: string
}

export const SEASONAL_EDITION_CATALOG: Record<SeasonalEdition, SeasonalEditionMeta> = {
  'christmas-newyear-2027': {
    id: 'christmas-newyear-2027',
    label: 'الكريسماس ورأس السنة',
    shortLabel: 'الكريسماس',
    eyebrow: 'HOLIDAYS & NEW YEAR · EAH EDITION',
    title: 'سنة جديدة سعيدة… وأجمل الأماكن حواليك',
    description:
      'استمتع بأجواء الشتاء والأعياد واكتشف الكافيهات والهدايا والعروض القريبة في منطقتك.',
    primaryCta: 'اكتشف أماكن الاحتفال',
    secondaryCta: 'عروض السنة الجديدة',
    accent: '#9bd8ff',
    startDate: '2026-12-20',
    endDate: '2027-01-08',
    dateHint: '20 ديسمبر – 8 يناير',
  },
  'ramadan-2027': {
    id: 'ramadan-2027',
    label: 'رمضان كريم',
    shortLabel: 'رمضان',
    eyebrow: 'RAMADAN 1448 · EAH SPECIAL EDITION',
    title: 'رمضان يجمعنا… واللي محتاجه أقرب',
    description:
      'اكتشف الأنشطة والخدمات القريبة، وتابع العروض المتاحة في منطقتك طول الشهر الكريم.',
    primaryCta: 'اكتشف الأنشطة',
    secondaryCta: 'شوف العروض',
    accent: '#f2d29a',
    startDate: '2027-02-08',
    endDate: '2027-03-08',
    dateHint: '8 فبراير – 8 مارس (قابل للتعديل حسب الرؤية)',
  },
  'eid-fitr-2027': {
    id: 'eid-fitr-2027',
    label: 'عيد الفطر المبارك',
    shortLabel: 'عيد الفطر',
    eyebrow: 'EID AL-FITR · EAH SPECIAL EDITION',
    title: 'فرحة العيد تبدأ من منطقتك',
    description:
      'رتّب خروجاتك واكتشف الأنشطة والخدمات والعروض المتاحة حواليك في أيام العيد.',
    primaryCta: 'خطط لخروجة',
    secondaryCta: 'استكشف العروض',
    accent: '#8ee5d5',
    startDate: '2027-03-09',
    endDate: '2027-03-12',
    dateHint: '9 – 12 مارس (قابل للتعديل حسب الرؤية)',
  },
  'sham-nessim-2027': {
    id: 'sham-nessim-2027',
    label: 'شم النسيم والربيع',
    shortLabel: 'شم النسيم',
    eyebrow: 'SPRING & SHAM EL-NESSIM · EAH EDITION',
    title: 'الربيع نور… اختار خروجة شم النسيم',
    description:
      'اكتشف الحدائق والمطاعم والفسح العائلية والعروض الربيعية القريبة منك في إجازة شم النسيم.',
    primaryCta: 'اكتشف الخروجات',
    secondaryCta: 'عروض الربيع',
    accent: '#b7f0a3',
    startDate: '2027-05-01',
    endDate: '2027-05-05',
    dateHint: '1 – 5 مايو',
  },
  'eid-adha-2027': {
    id: 'eid-adha-2027',
    label: 'عيد الأضحى المبارك',
    shortLabel: 'عيد الأضحى',
    eyebrow: 'EID AL-ADHA · EAH SPECIAL EDITION',
    title: 'كل سنة وإنت طيب… العيد الكبير في منطقتك',
    description:
      'اعرف مواعيد الأنشطة والمطاعم والخدمات الشغالة في أيام العيد، وتابع أقوى عروض منطقتك.',
    primaryCta: 'شوف الأنشطة المتاحة',
    secondaryCta: 'عروض العيد الكبير',
    accent: '#f6c78d',
    startDate: '2027-05-15',
    endDate: '2027-05-20',
    dateHint: '15 – 20 مايو (قابل للتعديل حسب الرؤية)',
  },
  'mawlid-2027': {
    id: 'mawlid-2027',
    label: 'المولد النبوي الشريف',
    shortLabel: 'المولد النبوي',
    eyebrow: 'MAWLID AL-NABI · EAH EDITION',
    title: 'مولد نبوي مبارك… كل عام وأنتم بخير',
    description:
      'اكتشف محلات الحلويات والأنشطة القريبة وتابع عروض المولد في منطقتك بسهولة.',
    primaryCta: 'اكتشف المحلات',
    secondaryCta: 'عروض المولد',
    accent: '#e2b8ff',
    startDate: '2027-08-12',
    endDate: '2027-08-17',
    dateHint: '12 – 17 أغسطس (قابل للتعديل حسب الرؤية)',
  },
  'back-to-school-2027': {
    id: 'back-to-school-2027',
    label: 'موسم المدارس',
    shortLabel: 'المدارس',
    eyebrow: 'BACK TO SCHOOL · EAH EDITION',
    title: 'موسم المدارس بدأ… كل احتياجاتك أقرب',
    description:
      'مكتبات، مستلزمات دراسة، ملابس، وخدمات تعليمية حواليك في مكان واحد وبأفضل العروض.',
    primaryCta: 'اكتشف المستلزمات',
    secondaryCta: 'عروض المدارس',
    accent: '#ffd88a',
    startDate: '2027-09-15',
    endDate: '2027-10-05',
    dateHint: '15 سبتمبر – 5 أكتوبر',
  },
}

export const SEASONAL_EDITION_LIST: SeasonalEditionMeta[] = SEASONAL_EDITION_IDS.map(
  (id) => SEASONAL_EDITION_CATALOG[id],
)

export type SeasonalEditionResolution = {
  edition: SeasonalEdition | null
  isPreview: boolean
}

type ResolveSeasonalEditionOptions = {
  now?: Date
  mode?: string | null
  preview?: string | null
  role?: string | null
}

const NO_EDITION: SeasonalEditionResolution = {
  edition: null,
  isPreview: false,
}

function getCairoDateKey(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Cairo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]))
  return `${values.year}-${values.month}-${values.day}`
}

export function isSeasonalEdition(value: string | null | undefined): value is SeasonalEdition {
  return (
    typeof value === 'string' &&
    (SEASONAL_EDITION_IDS as readonly string[]).includes(value)
  )
}

export function normalizeSeasonalEditionMode(
  value: string | null | undefined,
): SeasonalEditionMode {
  const normalized = value?.trim().toLowerCase() ?? 'auto'
  if (normalized === 'off') return 'off'
  if (isSeasonalEdition(normalized)) return normalized
  return 'auto'
}

/**
 * Resolve a seasonal visual edition using Cairo-local calendar dates.
 * A valid preview query is honored only for a server-verified super-admin.
 * The environment or admin override can adjust moon-sighting or manual campaigns.
 */
export function resolveSeasonalEdition({
  now = new Date(),
  mode = 'auto',
  preview = null,
  role = null,
}: ResolveSeasonalEditionOptions = {}): SeasonalEditionResolution {
  if (isSeasonalEdition(preview) && role === 'super_admin') {
    return { edition: preview, isPreview: true }
  }

  const normalizedMode = mode?.trim().toLowerCase() ?? 'auto'
  if (normalizedMode === 'off') return NO_EDITION
  if (isSeasonalEdition(normalizedMode)) {
    return { edition: normalizedMode, isPreview: false }
  }
  if (normalizedMode !== 'auto') return NO_EDITION

  const today = getCairoDateKey(now)
  const match = SEASONAL_EDITION_LIST.find(
    (meta) => today >= meta.startDate && today <= meta.endDate,
  )
  if (match) {
    return { edition: match.id, isPreview: false }
  }

  return NO_EDITION
}
