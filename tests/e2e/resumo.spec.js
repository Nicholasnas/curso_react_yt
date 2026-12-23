import { expect, test } from '@playwright/test'
import { comTarefas } from './helpers'

test('UC-06 e UC-10: escolher 10 minutos; o foco feito hoje aparece no resumo, com o estimado contra o feito', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 23, 9, 0) })
  await comTarefas(page, [{ id: 'a', title: 'Relatório' }])
  await page.getByRole('listitem').getByRole('link').click()
  await page.getByText('10', { exact: true }).click()
  await expect(page.getByRole('timer')).toHaveText('10:00')
  await page.reload()
  await expect(page.getByRole('radio', { name: '10 minutes' })).toBeChecked()
  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await page.clock.fastForward(10 * 60_000 + 1000)
  await expect(page.getByText('1 of 1 pomodoros')).toBeVisible()
  await page.getByRole('button', { name: 'Back', exact: true }).click()
  await page.getByRole('button', { name: /^Done: Relatório/ }).click()

  await page.getByRole('button', { name: 'Settings' }).click()
  await page.getByRole('link', { name: 'Weekly summary' }).click()
  await expect(page.getByRole('list', { name: 'Focus time per day' })).toContainText('Wed10 min')
  await expect(page.getByRole('list', { name: 'What you did' })).toHaveText('RelatórioCompleted, estimated 1, did 110 min')
  await page.getByRole('button', { name: 'Previous week' }).click()
  await expect(page.getByText('Nothing recorded this week.')).toBeVisible()
})

test('UC-12: a rotina da semana vira uma linha, e a tarefa excluída continua no resumo', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 25, 18, 0) })
  const dias = [21, 22, 23, 24, 25]
  const em = (dia) => new Date(2026, 11, dia, 9).toISOString()
  await comTarefas(page, [
    ...dias.map((dia) => ({ id: `d${dia}`, title: 'Duolingo', iscompleted: true, completedAt: em(dia), pomodorosDone: 1 })),
    { id: 'x', title: 'Old idea' },
  ])
  await page.evaluate((focos) => localStorage.setItem('focos', JSON.stringify(focos)), [
    ...dias.map((dia) => ({ id: `d${dia}:1`, taskId: `d${dia}`, title: 'Duolingo', em: em(dia), minutos: 10 })),
    { id: 'x:1', taskId: 'x', title: 'Old idea', em: em(22) },
  ])
  await page.goto('/task/x')
  await page.getByRole('button', { name: 'Delete task' }).click()
  await page.goto('/resumo')
  await expect(page.getByRole('list', { name: 'What you did' }).getByRole('listitem')).toHaveText([
    'Duolingo5 times, estimated 5, did 550 min',
    'Old ideaDeleted, did 125 min',
  ])
  await expect(page.getByText('1 h 15 min')).toBeVisible()
})
