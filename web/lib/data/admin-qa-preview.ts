import 'server-only'
import { headers } from 'next/headers'
import { getUserSession } from './user'
import { getAdminQaPreviewBusinesses, getAdminQaPreviewOffers } from './businesses'
import { canPreviewQaHomepage } from './published-business-pool'

export { mergeQaPreviewById } from './admin-qa-preview-utils'

/**
 * Resolve an explicit QA preview request against the current session and Host.
 * The service-role readers run only after the private preview gate passes.
 */
export async function getAdminQaPreviewData(requested: boolean) {
  if (!requested) {
    return { enabled: false, businesses: [], offers: [] } as const
  }

  const [session, requestHeaders] = await Promise.all([
    getUserSession().catch(() => null),
    headers(),
  ])
  const enabled = canPreviewQaHomepage(
    requested,
    session?.role ?? null,
    process.env.NEXT_PUBLIC_SITE_URL,
    requestHeaders.get('host'),
  )
  if (!enabled) return { enabled: false, businesses: [], offers: [] } as const

  const [businesses, offers] = await Promise.all([
    getAdminQaPreviewBusinesses(true, 100).catch(() => []),
    getAdminQaPreviewOffers(true, 50).catch(() => []),
  ])

  return { enabled: true, businesses, offers } as const
}

