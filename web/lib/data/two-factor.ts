import 'server-only'

export type TwoFactorState =
  | { enabled: false }
  | { enabled: true; enabled_at: string; backup_codes_remaining: number }

const DISABLED: TwoFactorState = { enabled: false }

/**
 * Two-factor authentication is intentionally unavailable until the login
 * challenge and protected-session enforcement are implemented end to end.
 *
 * Production and QA currently contain no user_2fa rows. Production also
 * intentionally has no service_role SELECT grant for that table, while the
 * setup/verify Server Actions remain closed. Do not probe the table and turn
 * this unsupported feature into a noisy runtime error; report it as disabled.
 * Reintroduce a read path only with an approved server-only RPC and a verified
 * Production/QA migration, alongside the complete login enforcement flow.
 */
export async function getTwoFactorState(_userId: string): Promise<TwoFactorState> {
  return DISABLED
}
