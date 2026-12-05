import { test, expect, qaFixtureCredentials, signInQaAccount } from './fixtures'

test.describe('Isolated QA role access and ownership boundaries', () => {
  test.beforeEach(() => {
    test.skip(
      !qaFixtureCredentials,
      'Set EAH_E2E_BATCH_CODE to a ready isolated QA fixture batch.',
    )
  })

  test('super admin can open the admin workspace and is redirected away from merchant tools', async ({
    page,
  }) => {
    await signInQaAccount(page, 'super_admin')

    await page.goto('/admin', { waitUntil: 'domcontentloaded' })
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByText('مركز قيادة المنصة')).toBeVisible()

    await page.goto('/merchant', { waitUntil: 'domcontentloaded' })
    await expect(page).toHaveURL(/\/admin(?:\?.*)?$/)
  })

  test('merchant owner sees only the activity linked to that account', async ({ page }) => {
    const ownerName = qaFixtureCredentials?.e2e.merchantOwnerBusinessName
    const outsiderName = qaFixtureCredentials?.e2e.merchantOutsiderBusinessName
    test.skip(!ownerName || !outsiderName, 'The QA batch is missing merchant ownership labels.')

    await signInQaAccount(page, 'merchant_owner')
    await page.goto('/merchant', { waitUntil: 'domcontentloaded' })

    await expect(page.getByRole('heading', { name: ownerName!, exact: true })).toBeVisible()
    await expect(page.getByText(outsiderName!, { exact: true })).toHaveCount(0)

    await page.goto('/admin', { waitUntil: 'domcontentloaded' })
    await expect(page).not.toHaveURL(/\/admin(?:\/|$)/)
  })

  test('second merchant sees their own activity, not the first merchant activity', async ({ page }) => {
    const ownerName = qaFixtureCredentials?.e2e.merchantOwnerBusinessName
    const outsiderName = qaFixtureCredentials?.e2e.merchantOutsiderBusinessName
    test.skip(!ownerName || !outsiderName, 'The QA batch is missing merchant ownership labels.')

    await signInQaAccount(page, 'merchant_outsider')
    await page.goto('/merchant', { waitUntil: 'domcontentloaded' })

    await expect(page.getByRole('heading', { name: outsiderName!, exact: true })).toBeVisible()
    await expect(page.getByText(ownerName!, { exact: true })).toHaveCount(0)
  })

  test('buyer cannot open admin or merchant order workspaces', async ({ page }) => {
    await signInQaAccount(page, 'customer')

    await page.goto('/admin', { waitUntil: 'domcontentloaded' })
    await expect(page).not.toHaveURL(/\/admin(?:\/|$)/)

    await page.goto('/merchant/orders', { waitUntil: 'domcontentloaded' })
    await expect(page).toHaveURL(/\/merchant\/apply(?:\?.*)?$/)
  })
})
