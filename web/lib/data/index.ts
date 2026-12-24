// ═══════════════════════════════════════════════════════════
// EAH — Data Layer (re-exports)
// ═══════════════════════════════════════════════════════════

export {
  getPublishedBusinesses,
  getFeaturedBusinesses,
  getNewBusinesses,
  getTrendingBusinesses,
  getActiveOffers,
  getNearbyBusinesses,
  getAdminQaPreviewBusinesses,
  getAdminQaPreviewOffers,
} from './businesses'
export type { Business, Offer } from './businesses'
export type { PublicBusiness } from './public-business'
