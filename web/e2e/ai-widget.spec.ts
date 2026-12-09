import { test, expect } from './fixtures'

test.describe('AI Widget', () => {
  test('floating button is visible', async ({ page }) => {
    await page.goto('/')
    const fab = page.getByRole('button', { name: 'فتح EAH AI' })
    await expect(fab).toBeVisible()
  })

  test('widget opens and shows suggestions', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: /مساعد/i }).click()
    await expect(page.getByRole('heading', { name: 'EAH AI' })).toBeVisible()
    await expect(page.getByText('مساعدك الذكي لاكتشاف الأنشطة والخدمات')).toBeVisible()
    await expect(page.getByText('ابدأ بسؤال جاهز')).toBeVisible()
    await expect(page.getByRole('button', { name: 'رشّحلي أماكن قريبة مني' })).toBeVisible()
  })

  test('API rejects empty message', async ({ request }) => {
    const res = await request.post('/api/ai/chat', {
      data: { message: '' },
    })
    expect(res.status()).toBe(400)
  })
})
