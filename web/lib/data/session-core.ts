export type AppRole = 'customer' | 'merchant' | 'super_admin'

/** Unknown or legacy role values always degrade to the least-privileged account role. */
export function normalizeAppRole(value: unknown): AppRole {
  if (value === 'super_admin') return 'super_admin'
  if (value === 'merchant') return 'merchant'
  return 'customer'
}

export function settledValue<T>(result: PromiseSettledResult<T>): T | null {
  return result.status === 'fulfilled' ? result.value : null
}
