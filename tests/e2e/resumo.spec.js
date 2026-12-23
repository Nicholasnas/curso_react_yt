import { expect, test } from '@playwright/test'
import { comTarefas } from './helpers'

test('UC-06: o foco feito hoje aparece no resumo, com o estimado contra o feito', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 23, 9, 0) })
  await comTarefas(page, [{ id: 'a', title: 'Relatório' }])
  await page.getByRole('listitem').getByRole('link').click()
  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await page.clock.fastForward(25 * 60_000 + 1000)
  await expect(page.getByText('1 of 1 pomodoros')).toBeVisible()
  await page.getByRole('button', { name: 'Back', exact: true }).click()
  await page.getByRole('button', { name: /^Done: Relatório/ }).click()

  await page.getByRole('button', { name: 'Settings' }).click()
  await page.getByRole('link', { name: 'Weekly summary' }).click()
  await expect(page.getByText('1 focus session, 25 min')).toBeVisible()
  await expect(page.getByText('Estimated 1, did 1')).toBeVisible()
  await page.getByRole('button', { name: 'Previous week' }).click()
  await expect(page.getByText('No focus sessions this week.')).toBeVisible()
})
