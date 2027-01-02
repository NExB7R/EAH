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
  await expect(page.getByRole('link', { name: /استكشف الدليل/ })).toBeVisible()

  expect(pageErrors).toEqual([])
})

const PUBLIC_PAGES = [
  { path: '/about', expectedContent: 'من قلب شبين القناطر' },
  { path: '/privacy', expectedContent: 'التزامنا' },
  { path: '/terms', expectedContent: 'قبول الشروط' },
  { path: '/support-palestine', expectedContent: 'الشفافية' },
] as const

for (const route of PUBLIC_PAGES) {
  test(`public page ${route.path} renders without a database connection`, async ({ page }) => {
    const pageErrors: string[] = []
    page.on('pageerror', (error) => pageErrors.push(error.message))

    const response = await page.goto(route.path, { waitUntil: 'domcontentloaded' })

    expect(response?.status(), `${route.path} HTTP response`).toBe(200)
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar')
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    await expect(page.locator('main').first()).toBeVisible()
    await expect(page.getByText(route.expectedContent, { exact: false }).first()).toBeVisible()
    expect(pageErrors).toEqual([])
  })
}

const ADDITIONAL_PUBLIC_PAGES = [
  { path: '/about/presentation', expectedContent: /شبيك لبيك/ },
  { path: '/cookies', expectedContent: /يعني إيه كوكيز/ },
  { path: '/faq', expectedContent: /كل اللي محتاج تعرفه عن EAH/ },
  { path: '/help', expectedContent: /إزاي تستخدم EAH/ },
  { path: '/roadmap', expectedContent: /الطريق لـ EAH الكامل/ },
  { path: '/trust', expectedContent: /معلومات مبنية على/ },
  { path: '/find', expectedHeading: 'ابحث برقم' },
  { path: '/contact', expectedContent: /إحنا هنا عشان نساعدك/ },
  { path: '/advertise', expectedContent: /خلّي نشاطك أقرب للمستخدمين/ },
  { path: '/pricing', expectedContent: /ابدأ بنشاطك/ },
  { path: '/explore', expectedContent: /تعذّر تحميل الدليل/ },
  { path: '/featured', expectedContent: /تعذّر تحميل الأنشطة المميزة/ },
  { path: '/offers', expectedContent: /تعذّر تحميل العروض/ },
  { path: '/nearby', expectedContent: /تعذّر تحميل الأنشطة/ },
  { path: '/new', expectedContent: /تعذّر تحميل القسم/ },
  { path: '/trends', expectedContent: /تعذّر تحميل القسم/ },
] as const

for (const route of ADDITIONAL_PUBLIC_PAGES) {
  test(`public route ${route.path} degrades safely without Supabase`, async ({ page }) => {
    const pageErrors: string[] = []
    page.on('pageerror', (error) => pageErrors.push(error.message))

    const response = await page.goto(route.path, { waitUntil: 'domcontentloaded' })

    expect(response?.status(), `${route.path} HTTP response`).toBe(200)
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar')
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    await expect(page.locator('main').first()).toBeVisible()
    if ('expectedHeading' in route) {
      await expect(
        page.getByRole('heading', { name: route.expectedHeading, exact: true }),
      ).toBeVisible()
    } else {
      await expect(page.getByText(route.expectedContent).first()).toBeVisible()
    }
    expect(pageErrors).toEqual([])
  })
}

test('shared section navigation stays responsive and preserves touch targets', async ({
  page,
}) => {
  const response = await page.goto('/explore', { waitUntil: 'domcontentloaded' })
  expect(response?.status()).toBe(200)

  const nav = page.getByRole('navigation', { name: 'التنقل بين الأقسام' })
  await expect(nav).toBeVisible()

  // Target the accessible PageHeader brand link and its primary smoke wordmark layer.
  const primaryLogoLink = page.locator('header a[aria-label="EAH — الرئيسية"]').first()
  await expect(primaryLogoLink).toBeVisible()
  const primaryLogo = primaryLogoLink.locator('img[src*="eah-word.webp"]').first()
  await expect(primaryLogo).toHaveAttribute('loading', 'eager')
  await expect(primaryLogo).toHaveAttribute('fetchpriority', 'high')
  const mobileDock = page.getByRole('navigation', { name: 'التنقل السريع' })

  for (const width of [320, 360, 390, 430, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 })

    if (width <= 768) {
      await expect(mobileDock).toBeVisible()

      const dockMetrics = await mobileDock.evaluate((element) => {
        const controls = Array.from(element.querySelectorAll('a, button'))
        const rect = element.getBoundingClientRect()

        return {
          viewportWidth: document.documentElement.clientWidth,
          left: rect.left,
          right: rect.right,
          controls: controls.map((control) => {
            const label = control.querySelector('span:last-child')
            const controlRect = control.getBoundingClientRect()
            const labelStyle = label ? getComputedStyle(label) : null

            return {
              width: controlRect.width,
              height: controlRect.height,
              fontSize: labelStyle ? Number.parseFloat(labelStyle.fontSize) : 0,
              labelFits: label ? label.scrollWidth <= label.clientWidth : true,
            }
          }),
        }
      })

      expect(dockMetrics.left, 'mobile dock left edge at ' + width + 'px').toBeGreaterThanOrEqual(-1)
      expect(dockMetrics.right, 'mobile dock right edge at ' + width + 'px').toBeLessThanOrEqual(dockMetrics.viewportWidth + 1)
      expect(dockMetrics.controls).toHaveLength(5)
      for (const [index, control] of dockMetrics.controls.entries()) {
        expect(control.width, 'dock control width ' + index + ' at ' + width + 'px').toBeGreaterThanOrEqual(44)
        expect(control.height, 'dock control height ' + index + ' at ' + width + 'px').toBeGreaterThanOrEqual(44)
        expect(control.fontSize, 'dock label font size ' + index + ' at ' + width + 'px').toBeGreaterThanOrEqual(11)
        expect(control.labelFits, 'dock label must remain readable ' + index + ' at ' + width + 'px').toBe(true)
      }
    } else {
      await expect(mobileDock).toBeHidden()
    }

    const metrics = await nav.evaluate((element) => {
      const firstLink = element.querySelector('a')
      const label = firstLink?.querySelector('span')
      const navRect = element.getBoundingClientRect()
      const itemRect = firstLink?.getBoundingClientRect()
      const labelStyle = label ? getComputedStyle(label) : null

      return {
        viewportWidth: document.documentElement.clientWidth,
        navLeft: navRect.left,
        navRight: navRect.right,
        itemWidth: itemRect?.width ?? 0,
        itemHeight: itemRect?.height ?? 0,
        labelDisplay: labelStyle?.display ?? 'missing',
        labelFontSize: labelStyle ? Number.parseFloat(labelStyle.fontSize) : 0,
        sectionLabels: Array.from(element.children).map((item) => {
          const itemLabel = item.querySelector('span')
          const itemStyle = itemLabel ? getComputedStyle(itemLabel) : null
          return {
            display: itemStyle?.display ?? 'missing',
            fontSize: itemStyle ? Number.parseFloat(itemStyle.fontSize) : 0,
            fits: itemLabel ? itemLabel.scrollWidth <= itemLabel.clientWidth : false,
          }
        }),
      }
    })

    expect(metrics.navLeft, 'navigation left edge at ' + width + 'px').toBeGreaterThanOrEqual(-1)
    expect(
      metrics.navRight,
      'navigation right edge at ' + width + 'px',
    ).toBeLessThanOrEqual(metrics.viewportWidth + 1)
    expect(metrics.itemWidth, 'first navigation target width at ' + width + 'px').toBeGreaterThanOrEqual(44)
    expect(metrics.itemHeight, 'first navigation target height at ' + width + 'px').toBeGreaterThanOrEqual(44)

    if (width <= 640) {
      expect(metrics.labelDisplay).toBe('block')
      expect(metrics.labelFontSize).toBeGreaterThanOrEqual(11)
    expect(metrics.sectionLabels).toHaveLength(8)
    for (const [index, label] of metrics.sectionLabels.entries()) {
      expect(label.display, 'section label display ' + index + ' at ' + width + 'px').toBe('block')
      expect(label.fontSize, 'section label font size ' + index + ' at ' + width + 'px').toBeGreaterThanOrEqual(11)
      expect(label.fits, 'section label must not truncate ' + index + ' at ' + width + 'px').toBe(true)
    }
    } else {
      expect(metrics.labelDisplay).toBe('none')
    }
  }
})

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
  const response = await page.goto('/', { waitUntil: 'domcontentloaded' })
  expect(response?.status()).toBe(200)
  await expect(page.locator('main h1').first()).toBeVisible()

  for (const width of [320, 360, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 })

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
