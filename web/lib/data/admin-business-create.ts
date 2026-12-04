export type AdminBusinessCreateFields = {
  name: string
  slug: string
  business_type: 'restaurant' | 'pharmacy' | 'delivery_office' | 'misc'
  custom_business_type?: string
  owner_profile_id?: string
  area?: string
  city?: string
  address_text?: string
  description?: string
  hook?: string
  is_open?: boolean
  accepts_online_orders?: boolean
}

/**
 * Build the persisted row for an admin-created activity.
 *
 * Owner assignment is optional and independent from publication.
 * Admin-created activities must always start unpublished; the browser cannot
 * bypass the separate admin review/publish action by submitting a form flag.
 */
export function buildAdminBusinessInsert(input: AdminBusinessCreateFields) {
  return {
    name: input.name,
    slug: input.slug,
    business_type: input.business_type,
    custom_business_type: input.custom_business_type || null,
    business_type_status:
      input.business_type === 'misc' && input.custom_business_type ? 'pending' : 'approved',
    owner_profile_id: input.owner_profile_id || null,
    source: 'admin' as const,
    area: input.area || null,
    city: input.city || null,
    address_text: input.address_text || null,
    description: input.description || null,
    hook: input.hook || null,
    is_open: input.is_open ?? true,
    accepts_online_orders: input.accepts_online_orders === true,
    is_published: false as const,
  }
}
