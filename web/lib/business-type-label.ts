export type BusinessTypeLabelInput = {
  business_type: string
  custom_business_type?: string | null
  business_type_status?: string | null
}

const BUILT_IN_LABELS: Record<string, string> = {
  restaurant: 'مطعم',
  pharmacy: 'صيدلية',
  delivery_office: 'توصيل',
  misc: 'أخرى',
}

/**
 * A proposed custom label is public-facing only after admin approval.
 * Until then the activity remains visible under the safe built-in category.
 */
export function getBusinessTypeLabel(business: BusinessTypeLabelInput): string {
  const customType = business.custom_business_type?.trim()
  if (business.business_type === 'misc' && business.business_type_status === 'approved' && customType) {
    return customType
  }

  return BUILT_IN_LABELS[business.business_type] ?? BUILT_IN_LABELS.misc!
}


export type ApprovedCustomBusinessTypeOption = {
  key: string
  label: string
  value: string
}

/** Normalize custom labels read from the approved-and-published category query. */
export function normalizeApprovedCustomBusinessTypes(
  values: readonly (string | null | undefined)[],
): ApprovedCustomBusinessTypeOption[] {
  const unique = new Map<string, ApprovedCustomBusinessTypeOption>()

  for (const value of values) {
    if (typeof value !== 'string') continue

    const label = value.trim().replace(/\s+/g, ' ')
    if (!label) continue

    const key = label.normalize('NFKC').toLocaleLowerCase('ar')
    if (!unique.has(key)) unique.set(key, { key, label, value: label })
  }

  return Array.from(unique.values()).sort((a, b) => a.label.localeCompare(b.label, 'ar'))
}
