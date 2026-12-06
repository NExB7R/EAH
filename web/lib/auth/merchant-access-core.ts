/**
 * Merchant role and business ownership are independent authorization facts.
 */
export function canManageMerchantBusiness(
  role: unknown,
  userId: string | null | undefined,
  ownerProfileId: string | null | undefined,
): boolean {
  return (
    role === 'merchant' &&
    typeof userId === 'string' &&
    userId.length > 0 &&
    ownerProfileId === userId
  )
}
