export type AppRole = 'customer' | 'merchant' | 'super_admin'

type SupabaseReadResult<T> = {
  data: T | null
  error: unknown | null
}

/** Unknown or legacy role values always degrade to the least-privileged account role. */
export function normalizeAppRole(value: unknown): AppRole {
  if (value === 'super_admin') return 'super_admin'
  if (value === 'merchant') return 'merchant'
  return 'customer'
}

/** Never consume partial data from a rejected request or an errored Supabase response. */
export function settledData<T>(result: PromiseSettledResult<SupabaseReadResult<T>>): T | null {
  if (result.status !== 'fulfilled' || result.value.error) return null
  return result.value.data
}

export function settledCount(
  result: PromiseSettledResult<{ count: number | null; error: unknown | null }>,
): number {
  if (result.status !== 'fulfilled' || result.value.error) return 0
  return result.value.count ?? 0
}
