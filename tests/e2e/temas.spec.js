import { expect, test } from '@playwright/test'
import { comTarefas } from './helpers'

const fundo = (page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor)
const barraDoCelular = (page) => page.locator('meta[name="theme-color"]').getAttribute('content')

test('escolher um tema muda as cores na hora e vale ao recarregar', async ({ page }) => {
  await comTarefas(page, [{ id: 'a', title: 'Read' }])
  expect(await fundo(page)).toBe('rgb(233, 237, 244)')
  await page.getByRole('button', { name: 'Settings' }).click()
  await page.getByText('Dracula', { exact: true }).click()
  expect(await fundo(page)).toBe('rgb(40, 42, 54)')
  expect(await barraDoCelular(page)).toBe('rgb(40, 42, 54)')
  await page.reload()
  await expect(page.getByRole('link', { name: 'Read' })).toBeVisible()
  expect(await fundo(page)).toBe('rgb(40, 42, 54)')
})

test('no tema escuro, os campos ficam na cor do cartão, sem o cinza do navegador', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('tema', '"escuro"'))
  await page.goto('/')
  expect(await page.getByLabel('Task title').evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgba(0, 0, 0, 0)')
})

test('pelo teclado, as setas trocam o tema', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Settings' }).focus()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('radio', { name: 'Gray' })).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'claro')
})

test('o tema salvo já vale antes de o app carregar, sem piscar nas cores padrão', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => localStorage.setItem('tema', '"escuro"'))
  // Sem o pacote principal, só o script do começo da página pode ter aplicado o tema
  await page.context().route('**/assets/index-*.js', (rota) => rota.abort())
  await page.evaluate(async () => {
    for (const registro of await navigator.serviceWorker.getRegistrations()) await registro.unregister()
  })
  await page.reload()
  await expect(page.locator('#root')).toBeEmpty()
  expect(await fundo(page)).toBe('rgb(15, 20, 29)')
})
