import type { Business } from './businesses'

const PUBLIC_BUSINESS_FIELDS = [
  'id',
  'slug',
  'name',
  'business_type',
  'custom_business_type',
  'business_type_status',
  'subcategory',
  'description',
  'hook',
  'area',
  'city',
  'address_text',
  'map_url',
  'cover_image_url',
  'logo_url',
  'is_open',
  'is_featured',
  'is_verified',
  'is_new_project',
  'is_opportunity',
  'opportunity_until',
  'opportunity_note',
  'successful_orders',
  'working_hours',
  'accepts_whatsapp_orders',
  'accepts_orders',
  'orders_enabled',
  'branches_count',
  'offers_count',
  'rating_avg',
  'rating_count',
  'location',
  'created_at',
  'updated_at',
] as const satisfies readonly (keyof Business)[]

export type PublicBusiness = Pick<Business, (typeof PUBLIC_BUSINESS_FIELDS)[number]>

/**
 * Public business DTO is an explicit allowlist. New fields remain private by
 * default; discovery ranking and publication controls are consumed on the server.
 */
export function toPublicBusiness(business: Business): PublicBusiness {
  const publicFields = Object.fromEntries(
    PUBLIC_BUSINESS_FIELDS.map((key) => [key, business[key]]),
  ) as unknown as PublicBusiness

  const hasApprovedCustomType = business.business_type_status === 'approved'
  return {
    ...publicFields,
    business_type_status: hasApprovedCustomType ? 'approved' : null,
    custom_business_type: hasApprovedCustomType ? business.custom_business_type ?? null : null,
  }
}
