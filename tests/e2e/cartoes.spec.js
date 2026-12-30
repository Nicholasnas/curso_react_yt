import { expect, test } from '@playwright/test'

const cartoesSalvos = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('cartoes')))

test('CU-06: importar o arquivo de exemplo, revisar um cartão próprio, excluir e desfazer', async ({ page }) => {
  const violacoes = []
  page.on('console', (aviso) => aviso.text().includes('Content Security Policy') && violacoes.push(aviso.text()))
  await page.goto('/review')
  await page.getByRole('link', { name: 'Your cards' }).click()

  const baixando = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Download an example' }).click()
  const exemplo = await (await baixando).path()
  await page.getByLabel('Choose file').setInputFiles(exemplo)
  await expect(page.getByText('2 new, 0 changed, 0 repeated.')).toBeVisible()
  expect(await cartoesSalvos(page)).toBeNull()
  await page.getByRole('button', { name: 'Import' }).click()
  await expect(page.getByText('Cards imported.')).toBeVisible()
  await page.getByLabel('Choose file').setInputFiles(exemplo)
  await expect(page.getByText('0 new, 0 changed, 2 repeated.')).toBeVisible()
  await page.getByRole('button', { name: 'Cancel' }).click()

  await page.getByRole('button', { name: 'Back' }).click()
  await expect(page.getByRole('link', { name: /^Docker/ })).toContainText('76 cards')
  await page.getByRole('link', { name: /^Inglês/ }).click()
  await page.getByRole('button', { name: 'Start' }).click()
  await expect(page.getByText('construir')).toBeVisible()
  await page.getByRole('button', { name: 'Show answer' }).click()
  await page.getByRole('button', { name: 'I knew it' }).click()
  expect(await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('revisoes'))))).toEqual(['exemplo-2'])

  await page.goto('/cards')
  await page.getByRole('button', { name: 'Delete topic: Inglês' }).click()
  expect(await cartoesSalvos(page)).toHaveLength(1)
  await page.getByRole('button', { name: 'Undo' }).click()
  expect(await cartoesSalvos(page)).toHaveLength(2)
  expect(violacoes).toEqual([])
})
