import { describe, expect, it } from 'vitest'
import {
  assertVercelPreviewDatabaseIsIsolated,
  EAH_PRIMARY_SUPABASE_PROJECT_REF,
  EAH_REQUIRED_QA_PROJECT_REF,
  getSupabaseProjectRef,
  getVercelPreviewDatabaseError,
  getVercelPreviewServiceRoleKeyError,
} from './preview-safety'

describe('Vercel Preview Supabase isolation', () => {
  it('extracts only canonical HTTPS Supabase project URLs', () => {
    expect(getSupabaseProjectRef('https://' + EAH_REQUIRED_QA_PROJECT_REF + '.supabase.co')).toBe(EAH_REQUIRED_QA_PROJECT_REF)
    expect(getSupabaseProjectRef('http://qtuiklyvlboazwcgyvoz.supabase.co')).toBeNull()
    expect(getSupabaseProjectRef('https://qtuiklyvlboazwcgyvoz.supabase.co.evil.test')).toBeNull()
    expect(getSupabaseProjectRef('https://user@qtuiklyvlboazwcgyvoz.supabase.co')).toBeNull()
    expect(getSupabaseProjectRef('not-a-url')).toBeNull()
  })

  it('does not impose the Vercel-only rule on Production or local development', () => {
    expect(getVercelPreviewDatabaseError({
      vercelEnv: 'production',
      supabaseUrl: 'https://' + EAH_PRIMARY_SUPABASE_PROJECT_REF + '.supabase.co',
      allowedProjectRef: EAH_PRIMARY_SUPABASE_PROJECT_REF,
    })).toBeNull()
    expect(getVercelPreviewDatabaseError({vercelEnv:undefined,supabaseUrl:undefined,allowedProjectRef:undefined})).toBeNull()
  })

  it('accepts only the approved isolated EAH QA project in Preview', () => {
    expect(getVercelPreviewDatabaseError({
      vercelEnv:'preview',
      supabaseUrl:'https://' + EAH_REQUIRED_QA_PROJECT_REF + '.supabase.co',
      allowedProjectRef:EAH_REQUIRED_QA_PROJECT_REF,
    })).toBeNull()
  })

  it('rejects missing configuration and the primary production project', () => {
    expect(getVercelPreviewDatabaseError({vercelEnv:'preview'})).toContain('EAH_QA_ALLOWED_PROJECT_REF')
    expect(getVercelPreviewDatabaseError({
      vercelEnv:'preview',
      supabaseUrl:'https://' + EAH_PRIMARY_SUPABASE_PROJECT_REF + '.supabase.co',
      allowedProjectRef:EAH_PRIMARY_SUPABASE_PROJECT_REF,
    })).not.toBeNull()
  })

  it('rejects non-approved refs and URL/ref mismatches', () => {
    expect(getVercelPreviewDatabaseError({
      vercelEnv:'preview',
      supabaseUrl:'https://qtuiklyvlboazwcgyvoz.supabase.co',
      allowedProjectRef:'abcdefghijklmnopqrst',
    })).not.toBeNull()
    expect(getVercelPreviewDatabaseError({
      vercelEnv:'preview',
      supabaseUrl:'https://abcdefghijklmnopqrst.supabase.co',
      allowedProjectRef:EAH_REQUIRED_QA_PROJECT_REF,
    })).not.toBeNull()
  })

  it('throws instead of allowing a Preview to connect to Production', () => {
    expect(() => assertVercelPreviewDatabaseIsIsolated({
      vercelEnv:'preview',
      supabaseUrl:'https://' + EAH_PRIMARY_SUPABASE_PROJECT_REF + '.supabase.co',
      allowedProjectRef:EAH_REQUIRED_QA_PROJECT_REF,
    })).toThrow(/cannot connect to the primary EAH database/i)
  })
})

describe('Vercel Preview server key isolation', () => {
  it('requires a server-side key in Preview but not in Production or local development', () => {
    expect(getVercelPreviewServiceRoleKeyError({ vercelEnv: 'preview' })).toContain(
      'QA-only SUPABASE_SERVICE_ROLE_KEY',
    )
    expect(
      getVercelPreviewServiceRoleKeyError({
        vercelEnv: 'preview',
        serviceRoleKey: 'qa-only-key',
      }),
    ).toBeNull()
    expect(getVercelPreviewServiceRoleKeyError({ vercelEnv: 'production' })).toBeNull()
    expect(getVercelPreviewServiceRoleKeyError({})).toBeNull()
  })
})
