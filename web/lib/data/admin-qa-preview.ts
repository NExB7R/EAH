import { getUserSession } from './user'
import { getAdminQaPreviewBusinesses, getAdminQaPreviewOffers } from './businesses'
import { canPreviewQaHomepage } from './published-business-pool'

/**
 * Resolve an explicit QA preview request against the current server session.
 * The query string is only a request; the service readers are called only
 * after the super-admin role is verified.
 */
export async function getAdminQaPreviewData(requested: boolean) {
  if (!requested) {
    return { enabled: false, businesses: [], offers: [] } as const
  }

  const session = await getUserSession().catch(() => null)
  const enabled = canPreviewQaHomepage(requested, session?.role ?? null)
  if (!enabled) return { enabled: false, businesses: [], offers: [] } as const

  const [businesses, offers] = await Promise.all([
    getAdminQaPreviewBusinesses(true, 100).catch(() => []),
    getAdminQaPreviewOffers(true, 50).catch(() => []),
  ])

  return { enabled: true, businesses, offers } as const
}

export function mergeQaPreviewById<T extends { id: string }>(
  publicRows: readonly T[],
  previewRows: readonly T[],
): T[] {
  const rows = new Map<string, T>()
  for (const row of publicRows) rows.set(row.id, row)
  for (const row of previewRows) rows.set(row.id, row)
  return [...rows.values()]
}
