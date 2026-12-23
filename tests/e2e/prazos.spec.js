import { expect, test } from '@playwright/test'
import { comTarefas, tarefasSalvas } from './helpers'

const secao = (page, name) => page.getByRole('region', { name })

test('UC-05: manter uma rotina semanal, desfazer um engano e reencontrá-la no dia', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 23, 9, 0) })
  await comTarefas(page, [{ id: 'a', title: 'Regar as plantas' }])
  await page.getByRole('listitem').getByRole('link').click()
  await page.getByLabel('Due date').fill('2026-12-23')
  await page.getByLabel('Repeat').selectOption({ label: 'Every week' })
  await page.getByRole('button', { name: 'Back', exact: true }).click()

  await expect(secao(page, 'Today').getByText('Due today')).toBeVisible()
  await secao(page, 'Today').getByRole('button', { name: /^Done: Regar as plantas/ }).click()
  await expect(secao(page, 'Later').getByText('Due Dec 30')).toBeVisible()

  await page.reload()
  await secao(page, 'Today').getByRole('button', { name: /^Done: Regar as plantas/ }).click()
  await expect(secao(page, 'Later')).toHaveCount(0)
  expect(await tarefasSalvas(page)).toHaveLength(1)

  await secao(page, 'Today').getByRole('button', { name: /^Done: Regar as plantas/ }).click()
  await page.clock.setSystemTime(new Date(2026, 11, 30, 9, 0))
  await page.reload()
  await expect(secao(page, 'Today').getByText('Due today')).toBeVisible()
  await expect(page.getByText('Completed (1)')).toBeVisible()
  await expect(page.getByRole('listitem').filter({ visible: true })).toHaveCount(1)
  await page.getByText('Completed (1)').click()
  await expect(page.getByRole('listitem').filter({ visible: true })).toHaveCount(2)
})
