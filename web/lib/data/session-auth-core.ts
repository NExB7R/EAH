import { isAuthSessionMissingError } from '@supabase/supabase-js'

/**
 * An absent session is the normal guest state on public pages.
 * Keep every other auth failure observable so invalid sessions and outages
 * are not silently treated as successful guest requests.
 */
export function isExpectedMissingAuthSessionError(error: unknown): boolean {
  return isAuthSessionMissingError(error)
}
