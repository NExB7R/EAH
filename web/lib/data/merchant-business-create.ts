export type MerchantPrimaryBranchInput = {
  businessId: string
  name: string
  area: string
  addressText: string
  latitude: number | null
  longitude: number | null
}

export function buildMerchantPrimaryBranch(input: MerchantPrimaryBranchInput) {
  return {
    business_id: input.businessId,
    name: input.name,
    area: input.area,
    address_text: input.addressText,
    latitude: input.latitude,
    longitude: input.longitude,
    phone: null,
    whatsapp: null,
    is_primary: true,
    is_active: true,
    sort_order: 0,
    working_hours: {},
  }
}

export type MerchantPrimaryLocationInput = Pick<
  MerchantPrimaryBranchInput,
  'businessId' | 'addressText' | 'latitude' | 'longitude'
>

export function buildMerchantPrimaryLocation(input: MerchantPrimaryLocationInput) {
  if (input.latitude === null || input.longitude === null) return null

  return {
    business_id: input.businessId,
    latitude: input.latitude,
    longitude: input.longitude,
    address_text: input.addressText,
    is_primary: true,
  }
}
