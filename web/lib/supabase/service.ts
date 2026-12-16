import 'server-only'
import { createClient } from '@supabase/supabase-js'
import {
  assertVercelPreviewDatabaseIsIsolated,
  assertVercelPreviewServiceRoleKeyIsConfigured,
} from './preview-safety'

// عميل service-role — bypass RLS
// ⚠️ للسيرفر فقط — ممنوع على الـ client
// ⚠️ كل عملية يجب تسجيلها في audit_logs
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY

  assertVercelPreviewDatabaseIsIsolated({
    vercelEnv: process.env.VERCEL_ENV,
    supabaseUrl: url,
    allowedProjectRef: process.env.EAH_QA_ALLOWED_PROJECT_REF,
  })
  assertVercelPreviewServiceRoleKeyIsConfigured({
    vercelEnv: process.env.VERCEL_ENV,
    serviceRoleKey: key,
  })

  if (!url || !key) {
    throw new Error(
      'Missing Supabase env vars: NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY',
    )
  }

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  })
}
