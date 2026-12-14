import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { axe, doubleType, noOverflow, offlineReady, section } from './support.js'

function card(page, id) {
  return page.locator('.journal-entry[data-entry="' + id + '"]')
}

async function add(page, id) {
  const notebook = section(page, 'caderno')
  await notebook.getByLabel('Conceito para guardar').selectOption(id)
  await notebook.getByRole('button', { name: 'Adicionar conceito' }).click()
}

function upload(page, value) {
  return page.getByLabel('Abrir arquivo de caderno').setInputFiles({
    name: 'arquivo.json', mimeType: 'application/json', buffer: Buffer.from(value),
  })
}

test('journal reorders topics, retains text literally and exports a versioned JSON file', async ({ page }) => {
  await page.goto('./#caderno')
  await add(page, 'motor')
  await expect(card(page, 'motor').getByRole('heading')).toBeFocused()
  await add(page, 'curva')
  await card(page, 'curva').getByRole('button', { name: 'Subir conceito' }).click()
  await expect(page.locator('.journal-entry').first()).toHaveAttribute('data-entry', 'curva')
  await card(page, 'curva').getByRole('textbox').fill('<strong>arco</strong>\nsem deslizamento')
  await card(page, 'curva').getByRole('checkbox').check()
  await page.reload()
  await expect(card(page, 'curva').getByRole('textbox')).toHaveValue('<strong>arco</strong>\nsem deslizamento')
  await expect(card(page, 'curva').getByRole('checkbox')).toBeChecked()
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Exportar caderno' }).click(),
  ])
  expect(download.suggestedFilename()).toBe('rota03-caderno.json')
  const payload = JSON.parse(await readFile(await download.path(), 'utf8'))
  expect(payload).toEqual({
    version: 1,
    entries: [
      { id: 'curva', read: true, note: '<strong>arco</strong>\nsem deslizamento' },
      { id: 'motor', read: false, note: '' },
    ],
  })
})

test('import previews changes and only adds valid missing concepts', async ({ page }) => {
  await page.goto('./#caderno')
  await add(page, 'motor')
  await card(page, 'motor').getByRole('textbox').fill('Local')
  await upload(page, '{')
  await expect(section(page, 'caderno').getByRole('status')).toContainText('Não foi possível')
  const backup = JSON.stringify({ version: 1, entries: [
    { id: 'motor', read: true, note: 'Bkp' },
    { id: 'awd', read: true, note: 'Novo' },
    { id: 'nope', read: false },
  ] })
  await upload(page, backup)
  const confirm = page.getByRole('button', { name: 'Confirmar importação' })
  await expect(confirm).toBeVisible()
  await expect(card(page, 'awd')).toHaveCount(0)
  await page.getByRole('button', { name: 'Cancelar importação' }).click()
  await expect(card(page, 'awd')).toHaveCount(0)
  await upload(page, backup)
  await confirm.click()
  await expect(card(page, 'awd').getByRole('textbox')).toHaveValue('Novo')
  await expect(card(page, 'motor').getByRole('textbox')).toHaveValue('Local')
  await expect(card(page, 'motor').getByRole('checkbox')).not.toBeChecked()
})

test('another tab refreshes notes and returns focus when a topic disappears', async ({ page, context }) => {
  await page.goto('./#caderno')
  await add(page, 'eixos')
  const second = await context.newPage()
  await second.goto('./#caderno')
  await card(second, 'eixos').getByRole('textbox').focus()
  await card(page, 'eixos').getByRole('textbox').fill('Separar direção de tração')
  await expect(card(second, 'eixos').getByRole('textbox')).toHaveValue('Separar direção de tração')
  await expect(card(second, 'eixos').getByRole('textbox')).toBeFocused()
  await card(page, 'eixos').getByRole('button', { name: 'Remover conceito' }).click()
  await expect(card(second, 'eixos')).toHaveCount(0)
  await expect(second.getByLabel('Conceito para guardar')).toBeFocused()
})

test('printing contains all notes even with the pending filter and does not change it', async ({ page }) => {
  await page.goto('./#caderno')
  await add(page, 'awd')
  await add(page, 'fwd')
  await card(page, 'awd').getByRole('textbox').fill('Não presumir divisão de torque')
  await card(page, 'awd').getByRole('checkbox').check()
  const filter = page.getByLabel('Mostrar no caderno')
  await filter.selectOption('unread')
  await expect(card(page, 'awd')).toHaveCount(0)
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('.journal-print')).toBeVisible()
  await expect(page.locator('.journal-print')).toContainText('Não presumir divisão de torque')
  await expect(page.locator('.journal-print')).toContainText('FWD · Tração dianteira')
  await page.emulateMedia({ media: 'screen' })
  await expect(filter).toHaveValue('unread')
  await expect(page.locator('.journal-print')).toBeHidden()
})

test('journal is usable offline at 360px with double text', async ({ page, context }) => {
  await page.setViewportSize({ width: 360, height: 850 })
  await page.goto('./')
  await offlineReady(page)
  await context.setOffline(true)
  await page.goto('./#caderno')
  await add(page, 'aderencia')
  await expect(card(page, 'aderencia').getByRole('heading')).toBeFocused()
  await axe(page)
  await doubleType(page)
  await noOverflow(page)
})
