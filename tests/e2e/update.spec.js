import { expect, test } from '@playwright/test'
import { offlineReady } from './support.js'

test('a new build waits for approval and retains unrelated caches', async ({ page, request }) => {
  await page.goto('./?tracao=awd#caderno')
  await offlineReady(page)
  await page.getByRole('button', { name: 'Adicionar conceito' }).click()
  const original = await page.evaluate(async () => {
    await caches.open('unrelated-test-cache')
    return (await caches.keys()).find(key => key.startsWith('rota03:'))
  })
  expect((await request.get('__test_revision?alternate=1')).status()).toBe(204)
  try {
    await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.ready
      await registration.update()
    })
    const button = page.getByRole('button', { name: 'Atualizar guia' })
    await expect(button).toBeVisible()
    const installed = await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.ready
      return { waiting: registration.waiting.state, keys: await caches.keys() }
    })
    const replacement = installed.keys.find(key => key.endsWith(':alternate-test'))
    expect(installed.waiting).toBe('installed')
    expect(installed.keys).toContain(original)
    expect(replacement).toBeTruthy()

    await Promise.all([page.waitForEvent('load'), button.click()])
    await expect(button).toHaveCount(0)
    await expect(page.getByRole('radio', { name: 'AWD Integral' })).toBeChecked()
    await expect(page.locator('.journal-entry')).toHaveCount(1)
    expect(await page.evaluate(() => caches.keys())).toEqual(expect.arrayContaining([replacement, 'unrelated-test-cache']))
    expect(await page.evaluate(() => caches.keys())).not.toContain(original)
  } finally {
    await request.get('__test_revision')
  }
})
