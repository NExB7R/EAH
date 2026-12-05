import { readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { request as playwrightRequest, test as base, expect, type Page } from '@playwright/test'

export type QaAccountKey = 'super_admin' | 'customer' | 'merchant_owner' | 'merchant_outsider'

type QaAccountCredential = {
  key: QaAccountKey
  phone: string
  password: string
  role: 'super_admin' | 'customer' | 'merchant'
}

type QaFixtureCredentials = {
  batchCode: string
  accounts: QaAccountCredential[]
  e2e: {
    publishedBusinessSlug: string | null
    draftBusinessName: string | null
    merchantOwnerBusinessName: string | null
    merchantOutsiderBusinessName: string | null
  }
}

function loadQaFixtureCredentials(): QaFixtureCredentials | null {
  const batchCode = process.env.EAH_E2E_BATCH_CODE?.trim()
  if (!batchCode) return null
  if (!/^[a-f0-9]{8}$/.test(batchCode)) {
    throw new Error('EAH_E2E_BATCH_CODE must be the eight-character code of an isolated QA fixture batch.')
  }

  const credentialsPath = resolve(process.cwd(), '.qa-test-credentials-' + batchCode + '.local.json')
  let fileMode: number
  let parsed: unknown
  try {
    fileMode = statSync(credentialsPath).mode
    parsed = JSON.parse(readFileSync(credentialsPath, 'utf8'))
  } catch {
    throw new Error('The local QA credentials file for EAH_E2E_BATCH_CODE could not be read.')
  }
  if ((fileMode & 0o077) !== 0) {
    throw new Error('The local QA credentials file must be private (mode 0600).')
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('The local QA credentials file has an invalid structure.')
  }

  const record = parsed as Partial<QaFixtureCredentials>
  if (record.batchCode !== batchCode || !Array.isArray(record.accounts) || !record.e2e) {
    throw new Error('The local QA credentials do not match the requested fixture batch.')
  }

  const requiredAccounts: QaAccountKey[] = [
    'super_admin',
    'customer',
    'merchant_owner',
    'merchant_outsider',
  ]
  for (const key of requiredAccounts) {
    const account = record.accounts.find((item) => item.key === key)
    if (
      !account ||
      !/^01[0125][0-9]{8}$/.test(account.phone) ||
      typeof account.password !== 'string' ||
      account.password.length < 8
    ) {
      throw new Error('The local QA credentials are missing a usable login for ' + key + '.')
    }
  }

  return record as QaFixtureCredentials
}

export const qaFixtureCredentials = loadQaFixtureCredentials()

export async function signInQaAccount(page: Page, key: QaAccountKey): Promise<void> {
  const account = qaFixtureCredentials?.accounts.find((item) => item.key === key)
  if (!account) {
    throw new Error('Set EAH_E2E_BATCH_CODE to a ready QA fixture batch before testing role access.')
  }

  await page.goto('/auth', { waitUntil: 'domcontentloaded' })
  await page.getByLabel('رقم الموبايل').fill(account.phone)
  await page.getByLabel('كلمة السر').fill(account.password)
  await page.getByRole('button', { name: 'دخول', exact: true }).click()
  await page.waitForURL((url) => url.pathname !== '/auth', { timeout: 20_000 })
}

const trustedToken = process.env.VERCEL_TRUSTED_OIDC_TOKEN
const targetUrl = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000'
const target = new URL(targetUrl)
const targetOrigin = target.origin
const trustedHeaders: Record<string, string> = trustedToken
  ? { 'x-vercel-trusted-oidc-idp-token': trustedToken }
  : {}

const productionProjectRef = 'npmpiivmdksdirrumbmt'
const allowedProjectRef = process.env.EAH_QA_ALLOWED_PROJECT_REF?.trim()
const configuredSupabaseUrls = [
  process.env.SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_URL,
].filter((value): value is string => Boolean(value?.trim()))

if (!['localhost', '127.0.0.1'].includes(target.hostname)) {
  throw new Error('EAH E2E refuses remote targets. Run the app locally against the isolated QA database.')
}
if (process.env.EAH_E2E_ALLOW_NONPROD !== 'yes') {
  throw new Error('Set EAH_E2E_ALLOW_NONPROD=yes only after confirming the isolated QA environment.')
}
if (!configuredSupabaseUrls.length || !allowedProjectRef) {
  throw new Error('EAH E2E requires a Supabase URL and EAH_QA_ALLOWED_PROJECT_REF.')
}

const configuredProjectRefs = configuredSupabaseUrls.map((configuredUrl) => {
  try {
    const supabaseUrl = new URL(configuredUrl)
    if (supabaseUrl.protocol !== 'https:') throw new Error('HTTPS required')
    return supabaseUrl.hostname.split('.')[0] ?? ''
  } catch {
    throw new Error('EAH E2E requires valid HTTPS Supabase project URLs.')
  }
})

if (
  configuredProjectRefs.some(
    (projectRef) =>
      !projectRef ||
      projectRef === productionProjectRef ||
      projectRef !== allowedProjectRef,
  )
) {
  throw new Error('EAH E2E blocked: every configured Supabase URL must match the approved non-production project ref.')
}

export const test = base.extend({
  page: async ({ page, context }, applyFixture) => {
    if (trustedToken) {
      await context.route('**/*', async (route) => {
        let requestOrigin: string

        try {
          requestOrigin = new URL(route.request().url()).origin
        } catch {
          await route.continue()
          return
        }

        if (requestOrigin !== targetOrigin) {
          await route.continue()
          return
        }

        const headers = await route.request().allHeaders()
        await route.continue({
          headers: {
            ...headers,
            ...trustedHeaders,
          },
        })
      })
    }

    await applyFixture(page)
  },

  request: async ({}, applyFixture) => {
    const apiContext = await playwrightRequest.newContext({
      baseURL: targetOrigin,
      extraHTTPHeaders: trustedHeaders,
      // Never forward the trusted token to another origin through a redirect.
      maxRedirects: 0,
    })

    try {
      await applyFixture(apiContext)
    } finally {
      await apiContext.dispose()
    }
  },
})

export { expect }
