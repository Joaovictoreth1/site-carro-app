import { expect, test } from '@playwright/test'
import { offlineReady } from './support.js'

test('cached deep links still select axle and curve settings offline', async ({ page, context, baseURL }) => {
  await page.goto('./')
  await offlineReady(page)
  const cached = await page.evaluate(async () => {
    const key = (await caches.keys()).find(name => name.startsWith('rota03:'))
    return (await (await caches.open(key)).keys()).map(request => request.url)
  })
  expect(cached).toContain(baseURL + 'index.html')
  expect(cached.some(url => url.includes('/assets/index-') && url.endsWith('.js'))).toBe(true)
  expect(cached.some(url => url.includes('/assets/index-') && url.endsWith('.css'))).toBe(true)
  expect(cached.some(url => url.includes('/assets/scene-'))).toBe(false)
  await context.setExtraHTTPHeaders({ 'x-rota-offline': 'true' })
  await context.setOffline(true)
  await page.goto('./?tracao=awd&turn=135#curva')
  await expect(page.getByRole('radio', { name: 'AWD Integral' })).toBeChecked()
  await expect(page.getByRole('slider', { name: 'Ângulo percorrido' })).toHaveValue('135')
  await page.getByRole('button', { name: 'Modelo 3D' }).click()
  await expect(page.locator('.viewer-status')).toContainText('Esquema 2D ativo.')
  await expect(page.locator('.diagram')).toBeVisible()
})

test('uncached nested routes show offline fallback and recover into the guide', async ({ page, context }) => {
  await page.goto('./')
  await offlineReady(page)
  await context.setExtraHTTPHeaders({ 'x-rota-offline': 'true' })
  await context.setOffline(true)
  const response = await page.goto('./missing/nested/')
  expect(response.status()).toBe(503)
  await expect(page.getByRole('heading')).toHaveText('Você está offline.')
  await page.getByRole('link', { name: 'Abrir o guia' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('De onde vem a tração?')
})

test('online nested routes return the 404 page rather than masking missing content', async ({ page }) => {
  const response = await page.goto('./missing/nested/')
  expect(response.status()).toBe(404)
  await expect(page.getByRole('heading')).toHaveText('Página não encontrada.')
  await page.getByRole('link', { name: 'Abrir o guia' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('De onde vem a tração?')
})

test('no-JavaScript navigation preserves all three axle definitions under the Pages path', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 360, height: 800 } })
  try {
    const page = await context.newPage()
    await page.goto(baseURL)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Rota 03 — Guia visual das trações')
    await expect(page.getByRole('main')).toContainText('As rodas da frente recebem torque')
    await expect(page.getByRole('main')).toContainText('As rodas de trás recebem torque')
    await expect(page.getByRole('main')).toContainText('Os dois eixos podem receber torque')
  } finally {
    await context.close()
  }
})
