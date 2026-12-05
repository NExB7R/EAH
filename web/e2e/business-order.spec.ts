import { test, expect, qaFixtureCredentials } from './fixtures'

test.describe('Published business discovery (pre-launch fixture data)', () => {
  test('search finds the published QA activity and never returns the QA draft', async ({ page }) => {
    const publishedSlug =
      process.env.EAH_E2E_PUBLISHED_BUSINESS_SLUG?.trim() ||
      qaFixtureCredentials?.e2e.publishedBusinessSlug?.trim() ||
      ''
    const draftName =
      process.env.EAH_E2E_DRAFT_BUSINESS_NAME?.trim() ||
      qaFixtureCredentials?.e2e.draftBusinessName?.trim() ||
      ''

    if (!publishedSlug || !/^eah-qa-test-[a-f0-9]{8}-[a-z0-9-]+$/.test(publishedSlug)) {
      throw new Error('Set EAH_E2E_PUBLISHED_BUSINESS_SLUG to a published E2E activity slug in the pre-launch fixture database.')
    }
    if (!draftName) {
      throw new Error('Set EAH_E2E_DRAFT_BUSINESS_NAME to the exact name of an unpublished QA fixture.')
    }

    await page.goto(`/businesses/${publishedSlug}`, { waitUntil: 'domcontentloaded' })
    const publishedPage = page.locator('main')
    await expect(publishedPage).toBeVisible()
    const businessName = (await publishedPage.locator('h1').first().innerText()).trim()
    expect(businessName).not.toBe('')

    await page.goto('/explore', { waitUntil: 'domcontentloaded' })
    const search = page.getByRole('search').getByRole('searchbox', { name: 'البحث' })
    await search.fill(businessName)
    await search.press('Enter')
    await expect(page).toHaveURL(/\/explore\?q=/)

    const matchingResult = page.locator(`a[href="/businesses/${publishedSlug}"]`).first()
    await expect(matchingResult).toBeVisible()

    await search.fill(draftName)
    await search.press('Enter')
    await expect(page).toHaveURL(/\/explore\?q=/)
    await expect(page.locator('a[href^="/businesses/"]')).toHaveCount(0)
  })
})
