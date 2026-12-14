import { expect, test } from '@playwright/test'
import { axe, doubleType, namedRow, noOverflow, section } from './support.js'

test('traction limits change the comparison only for configurations using that axle', async ({ page }) => {
  await page.goto('./#aderencia')
  const lab = section(page, 'aderencia')
  const front = namedRow(page, lab, 'FWD').getByRole('cell')
  const rear = namedRow(page, lab, 'RWD').getByRole('cell')
  const both = namedRow(page, lab, 'AWD').getByRole('cell')
  await expect(front).toHaveText(['50', '50', '20', '0'])
  await expect(both).toHaveText(['100', '70', '0', '30'])
  await lab.getByRole('button', { name: 'Menor limite na dianteira' }).click()
  await expect(front).toHaveText(['20', '20', '50', '0'])
  await expect(rear).toHaveText(['60', '60', '10', '0'])
  await expect(both).toHaveText(['80', '70', '0', '10'])
  await lab.getByRole('slider', { name: 'Limite do eixo dianteiro' }).press('Home')
  await expect(front).toHaveText(['0', '0', '70', '0'])
  await expect(rear).toHaveText(['60', '60', '10', '0'])
  await expect(both).toHaveText(['60', '60', '10', '0'])
  await lab.getByRole('button', { name: 'Restaurar aderência inicial' }).click()
  await expect(both).toHaveText(['100', '70', '0', '30'])
})

test('expanded limits explanation fits narrow, enlarged text and passes axe', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('./#aderencia')
  const lab = section(page, 'aderencia')
  await lab.getByRole('slider', { name: 'Esforço solicitado' }).press('End')
  await lab.getByText('Quais são as hipóteses?', { exact: true }).press('Enter')
  await axe(page)
  await doubleType(page)
  await noOverflow(page)
})
