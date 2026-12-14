import { expect, test } from '@playwright/test'
import { axe, doubleType, noOverflow, problems, section } from './support.js'

const widths = [360, 390, 414, 600, 768, 1024, 1280, 1440, 1920]

async function wholeHeaderLabels(page) {
  const fragments = await page.locator('.brand, .desktop-nav a:visible, .mobile-menu summary:visible, .mobile-menu[open] a:visible').evaluateAll(links => links.map(link =>
    [...link.childNodes].filter(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim()).map(node => {
      const range = document.createRange()
      range.selectNodeContents(node)
      return range.getClientRects().length
    }),
  ).flat())
  expect(fragments.every(count => count === 1)).toBe(true)
}

for (const width of widths) {
  test('Rota 03 fits at ' + width + 'px with standard and doubled computed text', async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('./')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('De onde vem a tração?')
    await noOverflow(page)
    await wholeHeaderLabels(page)
    await doubleType(page)
    await noOverflow(page)
    await wholeHeaderLabels(page)
    const menu = page.locator('.mobile-menu summary')
    if (await menu.isVisible()) {
      await menu.press('Enter')
      await wholeHeaderLabels(page)
      await noOverflow(page)
    }
  })
}

test('home has no automatic external requests and passes initial axe at narrow width', async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 360, height: 850 })
  const { errors, external } = problems(page, new URL(baseURL).origin)
  const response = await page.goto('./')
  expect(response.status()).toBe(200)
  await axe(page)
  expect(errors).toEqual([])
  expect(external).toEqual([])
})

test('mobile skip link and menu move focus to the right place and honor Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  const skip = page.getByRole('link', { name: 'Pular para o conteúdo' })
  await page.keyboard.press('Tab')
  await expect(skip).toBeFocused()
  await skip.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
  const toggle = page.locator('.mobile-menu summary')
  await toggle.press('Enter')
  const nav = page.getByRole('navigation', { name: 'Navegação móvel' })
  await nav.getByRole('link', { name: 'Atlas' }).press('Enter')
  await expect(section(page, 'atlas')).toBeFocused()
  await expect(nav).toBeHidden()
  await expect(page).toHaveURL(/#atlas$/)
  await toggle.evaluate(node => node.focus({ preventScroll: true }))
  await page.keyboard.press('Enter')
  await expect(nav.getByRole('link', { name: 'Atlas' })).toHaveAttribute('aria-current', 'location')
  await page.keyboard.press('Escape')
  await expect(toggle).toBeFocused()
  await expect(nav).toBeHidden()
})

test('chapter title stays pinned on wide view only while its cards are in view', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./#atlas')
  const heading = page.locator('.chapter-pin')
  const card = page.locator('.chapter-card').last()
  await expect(heading).toHaveCSS('position', 'sticky')
  await heading.evaluate(node => {
    const top = parseFloat(getComputedStyle(node).top)
    window.scrollBy(0, node.getBoundingClientRect().top - top + 5)
  })
  const first = await heading.boundingBox()
  const before = await card.boundingBox()
  await page.evaluate(() => window.scrollBy(0, 145))
  const second = await heading.boundingBox()
  const after = await card.boundingBox()
  expect(Math.abs(first.y - second.y)).toBeLessThan(2)
  expect(before.y - after.y).toBeGreaterThan(135)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(heading).toHaveCSS('position', 'static')
})

test('reading preferences update another tab and preserve the reduced-motion diagram', async ({ page, context }) => {
  await page.goto('./#notas')
  const other = await context.newPage()
  await other.goto('./#tracoes')
  await page.getByRole('checkbox', { name: 'Texto ampliado' }).check()
  await page.getByRole('checkbox', { name: 'Contraste reforçado' }).check()
  await page.getByRole('checkbox', { name: 'Reduzir movimento' }).check()
  const root = other.locator('html')
  await expect(root).toHaveAttribute('data-large', 'true')
  await expect(root).toHaveAttribute('data-contrast', 'true')
  await expect(root).toHaveAttribute('data-motion', 'true')
  await expect(other.getByRole('button', { name: 'Modelo 3D' })).toHaveCount(0)
  await other.reload()
  await expect(root).toHaveAttribute('data-contrast', 'true')
  await other.evaluate(() => localStorage.clear())
  await expect(page.getByRole('checkbox', { name: 'Texto ampliado' })).not.toBeChecked()
  await expect(page.getByRole('checkbox', { name: 'Reduzir movimento' })).not.toBeChecked()
})

test('blocked storage does not prevent accessible reading adjustments', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', {
    get() { throw new DOMException('blocked', 'SecurityError') },
  }))
  await page.goto('./#notas')
  await page.getByRole('checkbox', { name: 'Contraste reforçado' }).check()
  await expect(page.getByText('Armazenamento indisponível. Os ajustes valem só nesta página.')).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-contrast', 'true')
  await axe(page)
  await page.reload()
  await expect(page.getByRole('checkbox', { name: 'Contraste reforçado' })).not.toBeChecked()
})

test('legacy outbound resource links remain in the disclosure without prefetching', async ({ page, baseURL }) => {
  const { external } = problems(page, new URL(baseURL).origin)
  await page.goto('./#notas')
  const disclosure = page.getByText('Links do protótipo original', { exact: true })
  await disclosure.press('Enter')
  for (const [name, destination] of [
    ['Vite', 'https://vite.dev/'],
    ['React', 'https://react.dev/'],
    ['GitHub', 'https://github.com/vitejs/vite'],
    ['Discord', 'https://chat.vite.dev/'],
    ['X.com', 'https://x.com/vite_js'],
    ['Bluesky', 'https://bsky.app/profile/vite.dev'],
  ]) {
    await expect(page.getByRole('link', { name, exact: true })).toHaveAttribute('href', destination)
  }
  expect(external).toEqual([])
})
