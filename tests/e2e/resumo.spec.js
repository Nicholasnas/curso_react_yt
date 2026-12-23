import { expect, test } from '@playwright/test'
import { comTarefas } from './helpers'

test('UC-06: o foco feito hoje aparece no resumo, com o estimado contra o feito', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 23, 9, 0) })
  await comTarefas(page, [{ id: 'a', title: 'Relatório' }])
  await page.getByRole('button', { name: 'Ver detalhes' }).click()
  await page.getByRole('button', { name: 'Iniciar', exact: true }).click()
  await page.clock.fastForward(25 * 60_000 + 1000)
  await expect(page.getByText('1 de 1 pomodoros')).toBeVisible()
  await page.getByRole('button', { name: 'Voltar', exact: true }).click()
  await page.getByRole('button', { name: /^Relatório/ }).click()

  await page.getByRole('button', { name: 'Configurações' }).click()
  await page.getByRole('link', { name: 'Resumo da semana' }).click()
  await expect(page.getByText('1 foco, 25 min')).toBeVisible()
  await expect(page.getByText('Estimou 1, fez 1')).toBeVisible()
  await page.getByRole('button', { name: 'Semana anterior' }).click()
  await expect(page.getByText('Nenhum foco registrado nesta semana.')).toBeVisible()
})
