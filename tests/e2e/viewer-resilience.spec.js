import { expect, test } from '@playwright/test'

test.use({ serviceWorkers: 'block' })

test('a blocked dynamic import leaves the original diagram and allows a fresh page to recover', async ({ page }) => {
  const scene = /\/assets\/scene-.*\.js$/
  await page.route(scene, route => route.abort())
  await page.goto('./?tracao=rwd#tracoes')
  const toggle = page.getByRole('button', { name: 'Modelo 3D' })
  await toggle.click()
  await expect(page.locator('.viewer-status')).toHaveText('Não foi possível abrir o 3D. Esquema 2D ativo.')
  await expect(page.locator('canvas')).toHaveCount(0)
  await expect(page.locator('.axle[data-powered=true] circle')).toHaveAttribute('cx', '448')
  await page.unroute(scene)
  await page.reload()
  await toggle.click()
  await expect(page.locator('canvas')).toBeVisible()
})

test('a lost graphics context restores the selected diagram without changing the URL', async ({ page }) => {
  await page.goto('./?tracao=awd#tracoes')
  const toggle = page.getByRole('button', { name: 'Modelo 3D' })
  await toggle.click()
  const canvas = page.locator('canvas')
  await expect(canvas).toBeVisible()
  await page.getByRole('button', { name: 'Animar fluxo' }).click()
  await canvas.evaluate(node => {
    const context = node.getContext('webgl2')
    context.getExtension('WEBGL_lose_context').loseContext()
  })
  await expect(canvas).toHaveCount(0)
  await expect(page.locator('.viewer-status')).toHaveText('Conexão gráfica perdida. Esquema 2D ativo.')
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('.axle[data-powered=true]')).toHaveCount(2)
  await expect(page).toHaveURL(/tracao=awd#tracoes$/)
  await toggle.click()
  await expect(canvas).toBeVisible()
  await expect(page.getByRole('button', { name: 'Animar fluxo' })).toHaveAttribute('aria-pressed', 'false')
})

test('closing the model while the scene is downloading ignores the late result', async ({ page }) => {
  let unblock
  let requested
  const pending = new Promise(resolve => { unblock = resolve })
  const intercepted = new Promise(resolve => { requested = resolve })
  await page.route(/\/assets\/scene-.*\.js$/, async route => {
    requested()
    await pending
    await route.continue()
  })
  await page.goto('./#tracoes')
  const toggle = page.getByRole('button', { name: 'Modelo 3D' })
  await toggle.click()
  await intercepted
  await expect(page.locator('.viewer-status')).toHaveText('Carregando modelo 3D local.')
  await toggle.click()
  const response = page.waitForResponse(/\/assets\/scene-.*\.js$/)
  unblock()
  expect((await response).ok()).toBe(true)
  await expect(page.locator('.viewer-status')).toHaveText('Esquema 2D ativo.')
  await expect(page.locator('.diagram')).toBeVisible()
  await toggle.click()
  await expect(page.locator('canvas')).toBeVisible()
})
