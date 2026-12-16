import 'server-only'
import { headers } from 'next/headers'
import { getUserSession } from './user'
import { getAdminQaPreviewBusinesses, getAdminQaPreviewOffers } from './businesses'
import { getQaPreviewBusinessIds } from './admin-qa-preview-utils'
import type { Business, Offer } from './businesses'
import { canPreviewQaHomepage } from './published-business-pool'
import { SITE_URL } from '@/lib/site-config'

export { getQaPreviewBusinessIds, mergeQaPreviewById } from './admin-qa-preview-utils'

/**
 * Resolve an explicit QA preview request against the current session and Host.
 * The service-role readers run only after the private preview gate passes.
 */
export type QaPreviewData = {
  enabled: boolean
  businesses: Business[]
  offers: Offer[]
}

export async function getAdminQaPreviewData(requested: boolean): Promise<QaPreviewData> {
  if (!requested) {
    return { enabled: false, businesses: [], offers: [] }
  }

  const [session, requestHeaders] = await Promise.all([
    getUserSession().catch(() => null),
    headers(),
  ])
  const enabled = canPreviewQaHomepage(
    requested,
    session?.role ?? null,
    SITE_URL,
    requestHeaders.get('host'),
  )
  if (!enabled) return { enabled: false, businesses: [], offers: [] }

  const businesses = await getAdminQaPreviewBusinesses(true, 100).catch((): Business[] => [])
  const previewBusinessIds = getQaPreviewBusinessIds(businesses)
  const offers = await getAdminQaPreviewOffers(true, previewBusinessIds, 50).catch(
    (): Offer[] => [],
  )

  return { enabled: true, businesses, offers }
}

