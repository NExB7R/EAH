import 'server-only'

import { createServiceClient } from '@/lib/supabase/service'
import { requireAdmin } from './admin'

/**
 * Return a Service Role client only after validating the current request's
 * super-admin session. Keep Service Role reads behind this boundary.
 */
export async function createAdminServiceClient() {
  const context = await requireAdmin()
  if (!context.ok) {
    throw new Error(context.error)
  }
  return createServiceClient()
}
