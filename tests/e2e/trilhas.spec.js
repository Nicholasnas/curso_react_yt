import { expect, test } from '@playwright/test'
import { lerDoNavegador } from './helpers'

const conceito = (page, nome) => page.getByRole('listitem').filter({ hasText: nome })

test('TRILHA-01: estudar fora da ordem firma o conceito e mantém a sugestão no começo', async ({ page }) => {
  await page.goto('/review')
  await page.getByRole('link', { name: /^Concurrency in practice/ }).click()
  await expect(conceito(page, 'Processos e threads')).toContainText('Suggested next')

  await page.getByRole('link', { name: /Falhas entre serviços/ }).click()
  await page.reload()
  await expect(page.getByRole('radio', { name: 'Falhas entre serviços' })).toBeChecked()
  await page.getByRole('button', { name: 'Start' }).click()
  for (let feitos = 0; feitos < 6; feitos += 1) {
    await expect(page.getByText(`${feitos} of 6 done`)).toBeVisible()
    await page.getByRole('button', { name: 'Show answer' }).click()
    await page.getByRole('button', { name: 'I knew it' }).click()
  }
  await expect(page.getByText('6 of 6 right the first time')).toBeVisible()

  await page.getByRole('button', { name: 'Back', exact: true }).click()
  await expect(page).toHaveURL(/\/review\/path\/concorrencia$/)
  await expect(conceito(page, 'Falhas entre serviços')).toContainText('Solid')
  await expect(conceito(page, 'Processos e threads')).toContainText('Suggested next')
  expect(Object.keys(await lerDoNavegador(page, 'revisoes'))).toHaveLength(6)
})

test('a trilha abre pelo teclado, e um endereço errado volta para Review', async ({ page }) => {
  await page.goto('/review/path/concorrencia')
  await page.getByRole('link', { name: /Memória/ }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('radio', { name: 'Memória' })).toBeChecked()

  await page.goto('/review/path/outra')
  await expect(page).toHaveURL(/\/review$/)
})
