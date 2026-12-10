import { expect, test } from '@playwright/test'

test.describe('Nav — landing page', () => {
  test('clicar no logo faz scroll para o topo da página', async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => window.scrollTo(0, 800))
    await page.waitForFunction(() => window.scrollY > 100)

    await page.getByRole('link', { name: 'Gabar — página inicial' }).click()

    await page.waitForFunction(() => window.scrollY === 0, { timeout: 3000 })
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })

  test('menu mobile: abre com os links do site e das seções', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/')

    await page.getByRole('button', { name: 'Abrir menu' }).click()
    const menu = page.getByRole('menu')
    await expect(menu).toBeVisible()
    await expect(menu.getByRole('menuitem', { name: 'Concursos' })).toBeVisible()
    await expect(menu.getByRole('menuitem', { name: 'História' })).toBeVisible()
  })

  test('menu mobile: Esc fecha o menu', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/')

    await page.getByRole('button', { name: 'Abrir menu' }).click()
    await expect(page.getByRole('menu')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('menu')).toBeHidden()
  })
})
