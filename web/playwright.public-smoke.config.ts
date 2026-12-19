import { defineConfig, devices } from '@playwright/test'

const CLOSED_LOCAL_SUPABASE_URL = 'http://127.0.0.1:9'
const PLACEHOLDER_KEY = 'eah-no-database-smoke-placeholder'
const BASE_URL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000'

const target = new URL(BASE_URL)
if (
  !['localhost', '127.0.0.1'].includes(target.hostname) ||
  target.protocol !== 'http:'
) {
  throw new Error(
    'Public no-database smoke tests only support a local HTTP target.',
  )
}
if (
  process.env.NEXT_PUBLIC_SUPABASE_URL !== CLOSED_LOCAL_SUPABASE_URL ||
  process.env.SUPABASE_URL !== CLOSED_LOCAL_SUPABASE_URL ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY !== PLACEHOLDER_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY !== PLACEHOLDER_KEY
) {
  throw new Error(
    [
      'Public no-database smoke tests require the closed local',
      'Supabase target and placeholder keys.',
    ].join(' '),
  )
}

export default defineConfig({
  testDir: './e2e',
  testMatch: ['public-no-database.smoke.spec.ts'],
  fullyParallel: false,
  forbidOnly: true,
  retries: 0,
  workers: 1,
  reporter: [['list']],
  timeout: 30_000,
  use: {
    baseURL: BASE_URL,
    ...devices['Desktop Chrome'],
    channel: 'chrome',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  webServer: {
    command: 'npm run dev',
    url: BASE_URL,
    reuseExistingServer: true,
    timeout: 120_000,
  },
})
