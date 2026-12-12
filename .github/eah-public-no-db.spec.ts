import { expect, test } from '@playwright/test'

const CLOSED_LOCAL_SUPABASE_URL = 'http://127.0.0.1:9'

test.beforeAll(() => {
  // This suite deliberately runs without a database, users, or service credentials.
  expect(process.env.NEXT_PUBLIC_SUPABASE_URL).toBe(CLOSED_LOCAL_SUPABASE_URL)
  expect(process.env.SUPABASE_URL).toBe(CLOSED_LOCAL_SUPABASE_URL)
  expect(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY).toBe(
    'eah-no-database-smoke-placeholder',
  )
  expect(process.env.SUPABASE_SERVICE_ROLE_KEY).toBe(
    'eah-no-database-smoke-placeholder',
  )
})

test('home remains usable and explains temporary directory unavailability', async ({ page }) => {
  const pageErrors: string[] = []
  page.on('pageerror', (error) => pageErrors.push(error.message))

  const response = await page.goto('/', { waitUntil: 'domcontentloaded' })

  expect(response?.status()).toBe(200)
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar')
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await expect(page.locator('main h1').first()).toBeVisible()
  await expect(page.getByRole('link', { name: 'كل الأنشطة', exact: true })).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'الدليل مش ظاهر بالكامل دلوقتي', exact: true }),
  ).toBeVisible()
  await expect(page.getByRole('link', { name: 'افتح الاكتشاف', exact: true })).toBeVisible()

  expect(pageErrors).toEqual([])
})

for (const route of ['/about', '/privacy', '/terms', '/support-palestine']) {
  test(`public page ${route} renders without a database connection`, async ({ page }) => {
    const pageErrors: string[] = []
    page.on('pageerror', (error) => pageErrors.push(error.message))

    const response = await page.goto(route, { waitUntil: 'domcontentloaded' })

    expect(response?.status(), `${route} HTTP response`).toBe(200)
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar')
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    await expect(page.locator('main h1').first()).toBeVisible()
    expect(pageErrors).toEqual([])
  })
}

test('PWA manifest is served as valid Arabic RTL JSON', async ({ page }) => {
  const response = await page.request.get('/manifest.webmanifest')

  expect(response.status()).toBe(200)
  expect(response.headers()['content-type']).toContain('application/manifest+json')

  const manifest = await response.json()
  expect(manifest).toMatchObject({
    lang: 'ar',
    dir: 'rtl',
    display: 'standalone',
    scope: '/',
  })
  expect(Array.isArray(manifest.icons)).toBe(true)
  expect(manifest.icons.length).toBeGreaterThan(0)
})

test('home document has no horizontal overflow from 320px through desktop widths', async ({
  page,
}) => {
  for (const width of [320, 360, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 })

    const response = await page.goto('/', { waitUntil: 'domcontentloaded' })
    expect(response?.status(), `home HTTP response at ${width}px`).toBe(200)
    await expect(page.locator('main h1').first()).toBeVisible()

    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
    }))

    expect(
      dimensions.document,
      `home document scrollWidth at ${width}px`,
    ).toBeLessThanOrEqual(dimensions.viewport + 1)
  }
})
