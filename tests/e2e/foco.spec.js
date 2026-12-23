import { expect, test } from '@playwright/test'
import { cartao, comTarefas, tarefasSalvas } from './helpers'

const secao = (page, name) => page.getByRole('region', { name })
const NOITE = new Date(2026, 11, 23, 23, 58)

test('UC-01: escolher o dia, com aviso na 4ª tarefa, e reencontrar tudo no dia seguinte', async ({ page }) => {
  await page.clock.install({ time: NOITE })
  await comTarefas(page, ['A1', 'B2', 'C3', 'D4', 'E5'].map((title) => ({ id: title, title, priority: 'alta' })))
  await expect(secao(page, 'Today')).toContainText('Choose up to 3 tasks to focus on today.')

  for (const titulo of ['A1', 'B2', 'C3']) await cartao(page, titulo).getByRole('button', { name: 'Do today' }).click()
  await expect(page.getByText(/Busy day/)).toHaveCount(0)
  await cartao(page, 'D4').getByRole('button', { name: 'Do today' }).click()
  await expect(page.getByText('Busy day: 4 tasks. It is easier to focus with up to 3.')).toBeVisible()
  await cartao(page, 'D4').getByRole('button', { name: 'Move to Later' }).click()
  await expect(secao(page, 'Later').getByRole('listitem')).toHaveCount(2)

  await page.clock.fastForward(3 * 60_000)
  await expect(secao(page, 'Today').getByText('From yesterday')).toHaveCount(3)
  await page.reload()
  await expect(secao(page, 'Today').getByRole('listitem')).toHaveCount(3)
  expect((await tarefasSalvas(page)).map((t) => t.todaySince)).toEqual(['2026-12-23', '2026-12-23', '2026-12-23', null, null])
})

test('UC-02: concluir as etapas e a tarefa pelo painel, sem sair da lista', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 23, 9, 0) })
  await comTarefas(page, [
    { id: 'a', title: 'Relatório', subtasks: [{ id: '1', title: 'Rascunho' }, { id: '2', title: 'Revisão' }] },
  ])
  await page.getByRole('button', { name: 'View details' }).click()
  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await page.getByRole('button', { name: 'Back', exact: true }).click()

  const painel = page.getByRole('complementary', { name: 'In progress' })
  await painel.getByRole('button', { name: 'Complete step' }).click()
  await expect(painel.getByRole('heading', { name: 'Revisão' })).toBeVisible()
  await expect(painel.getByRole('button', { name: 'Pause' })).toBeVisible()
  await painel.getByRole('button', { name: 'Complete step' }).click()
  await painel.getByRole('button', { name: 'Complete task' }).click()
  await expect(painel).toHaveCount(0)
  await expect(page).toHaveURL('/')
  expect((await tarefasSalvas(page))[0]).toMatchObject({ iscompleted: true, subtasks: [{ done: true }, { done: true }] })
})
