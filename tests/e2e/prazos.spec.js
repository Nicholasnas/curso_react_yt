import { expect, test } from '@playwright/test'
import { comTarefas, tarefasSalvas } from './helpers'

const secao = (page, name) => page.getByRole('region', { name })

test('UC-05: manter uma rotina semanal, desfazer um engano e reencontrá-la no dia', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 23, 9, 0) })
  await comTarefas(page, [{ id: 'a', title: 'Regar as plantas' }])
  await page.getByRole('button', { name: 'Ver detalhes' }).click()
  await page.getByLabel('Prazo').fill('2026-12-23')
  await page.getByLabel('Repetir').selectOption({ label: 'Toda semana' })
  await page.getByRole('button', { name: 'Voltar', exact: true }).click()

  await expect(secao(page, 'Hoje').getByText('Vence hoje')).toBeVisible()
  await secao(page, 'Hoje').getByRole('button', { name: /^Regar as plantas/ }).click()
  await expect(secao(page, 'Depois').getByText('Vence em 30/12')).toBeVisible()

  await page.reload()
  await secao(page, 'Hoje').getByRole('button', { name: /^Regar as plantas/ }).click()
  await expect(secao(page, 'Depois')).toHaveCount(0)
  expect(await tarefasSalvas(page)).toHaveLength(1)

  await secao(page, 'Hoje').getByRole('button', { name: /^Regar as plantas/ }).click()
  await page.clock.setSystemTime(new Date(2026, 11, 30, 9, 0))
  await page.reload()
  await expect(secao(page, 'Hoje').getByText('Vence hoje')).toBeVisible()
  await expect(page.getByText('Concluídas (1)')).toBeVisible()
  await expect(page.getByRole('listitem').filter({ visible: true })).toHaveCount(1)
  await page.getByText('Concluídas (1)').click()
  await expect(page.getByRole('listitem').filter({ visible: true })).toHaveCount(2)
})
