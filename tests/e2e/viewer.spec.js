import { expect, test } from '@playwright/test'
import { axe, noOverflow, doubleType, section } from './support.js'

test('direct links and browser history restore powered axles and focus', async ({ page }) => {
  await page.goto('./?tracao=rwd#tracoes')
  const explorer = section(page, 'tracoes')
  await expect(explorer.getByRole('radio', { name: 'RWD Traseira' })).toBeChecked()
  const powered = explorer.locator('.axle[data-powered=true]')
  await expect(powered).toHaveCount(1)
  await expect(powered.locator('circle')).toHaveAttribute('cx', '448')
  await page.locator('.hero-index').getByRole('link', { name: 'AWD Integral' }).click()
  await expect(explorer).toBeFocused()
  await expect(powered).toHaveCount(2)
  await expect(page).toHaveURL(/tracao=awd#tracoes$/)
  await page.goBack()
  await expect(explorer.getByRole('radio', { name: 'RWD Traseira' })).toBeChecked()
  await expect(powered.locator('circle')).toHaveAttribute('cx', '448')
})

test('the real renderer is lazy and shows different axles for all three choices', async ({ page }) => {
  const requests = []
  page.on('request', request => requests.push(request.url()))
  await page.goto('./#tracoes')
  expect(requests.some(url => /scene-/.test(url))).toBe(false)
  const toggle = page.getByRole('button', { name: 'Modelo 3D' })
  await toggle.click()
  const canvas = page.locator('.model canvas')
  await expect(canvas).toBeVisible()
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  expect(requests.some(url => /scene-/.test(url))).toBe(true)
  const next = async id => {
    await page.getByRole('radio', { name: id }).check()
    return canvas.screenshot()
  }
  const fwd = await next('FWD Dianteira')
  const rwd = await next('RWD Traseira')
  const awd = await next('AWD Integral')
  expect(fwd.equals(rwd)).toBe(false)
  expect(awd.equals(rwd)).toBe(false)
  expect(awd.equals(fwd)).toBe(false)
  await page.getByRole('button', { name: 'Vista frontal' }).click()
  const front = await canvas.screenshot()
  expect(front.equals(awd)).toBe(false)
  const play = page.getByRole('button', { name: 'Animar fluxo' })
  await play.click()
  const running = await canvas.screenshot()
  await expect.poll(async () => (await canvas.screenshot()).equals(running)).toBe(false)
  await play.click()
  await expect(play).toHaveAttribute('aria-pressed', 'false')
  await axe(page)
  await toggle.click()
  await expect(canvas).not.toBeVisible()
  await expect(page.locator('.diagram')).toBeVisible()
})

test('missing WebGL leaves the diagram active without loading Three', async ({ page }) => {
  const requests = []
  page.on('request', req => requests.push(req.url()))
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' ? null : original.call(this, type, ...args)
    }
  })
  await page.goto('./#tracoes')
  await page.getByRole('button', { name: 'Modelo 3D' }).click()
  await expect(page.locator('.viewer-status')).toContainText('WebGL indisponível')
  await expect(page.locator('.diagram')).toBeVisible()
  expect(requests.some(url => /scene-/.test(url))).toBe(false)
})

test('changing motion preference disposes the viewer and restores the 2D diagram', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./#tracoes')
  const toggle = page.getByRole('button', { name: 'Modelo 3D' })
  await expect(toggle).toHaveCount(0)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await toggle.click()
  await expect(page.locator('canvas')).toBeVisible()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('canvas')).toHaveCount(0)
  await expect(page.locator('.diagram')).toBeVisible()
  await expect(toggle).toHaveCount(0)
})

test('an active viewer fits mobile at double type and preserves 2D during print', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('./#tracoes')
  await page.getByRole('button', { name: 'Modelo 3D' }).click()
  await expect(page.locator('canvas')).toBeVisible()
  await doubleType(page)
  await noOverflow(page)
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('canvas')).toBeHidden()
})
