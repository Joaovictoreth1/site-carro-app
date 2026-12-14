import { createRequire } from 'node:module'
import { expect } from '@playwright/test'

const require = createRequire(import.meta.url)

export async function axe(page) {
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') })
  const violations = await page.evaluate(async () => {
    const options = { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } }
    const results = await window.axe.run(options)
    return results.violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(node => node.target) }))
  })
  expect(violations).toEqual([])
}

export async function doubleType(page) {
  await page.evaluate(() => {
    const nodes = [...document.body.querySelectorAll('*')].filter(node => node instanceof HTMLElement)
    const sizes = nodes.map(node => parseFloat(getComputedStyle(node).fontSize))
    nodes.forEach((node, index) => {
      if (Number.isFinite(sizes[index])) node.style.fontSize = 2 * sizes[index] + 'px'
    })
  })
}

export async function noOverflow(page) {
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    page: document.documentElement.scrollWidth,
    projections: [...document.querySelectorAll('.comparison-table, .topic-dialog[open], .model canvas')]
      .filter(node => node.getBoundingClientRect().width)
      .map(node => [node.tagName, node.clientWidth, node.scrollWidth]),
  }))
  expect(dimensions.page).toBeLessThanOrEqual(dimensions.viewport + 1)
  for (const [tag, width, content] of dimensions.projections) expect(content, tag).toBeLessThanOrEqual(width + 1)
}

export async function offlineReady(page) {
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true)
}

export function section(page, id) {
  return page.locator('#' + id)
}

export function problems(page, origin) {
  const errors = []
  const external = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('request', request => {
    const url = new URL(request.url())
    if (url.protocol.startsWith('http') && url.origin !== origin) external.push(url.href)
  })
  return { errors, external }
}

export function namedRow(page, scope, name) {
  return scope.getByRole('row').filter({ has: page.getByRole('rowheader', { name, exact: true }) })
}

export async function sliderValue(slider, end) {
  await slider.focus()
  await slider.press(end === 'max' ? 'End' : 'Home')
}
