import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { cartao, comTarefas, tarefasSalvas } from './helpers'

const secao = (page, name) => page.getByRole('region', { name })
const painel = (page) => page.getByRole('complementary', { name: 'In progress' })
const botao = (dentro, name) => dentro.getByRole('button', { name, exact: true })
const MANHA = new Date(2026, 11, 23, 9, 0)

async function iniciarFoco(page, titulo) {
  await cartao(page, titulo).getByRole('link').click()
  await botao(page, 'Start').click()
  await botao(page, 'Back').click()
}

test('UC-01: do app aberto ao timer rodando em até 5 cliques, com as vencidas já em Hoje', async ({ page }) => {
  await page.clock.install({ time: MANHA })
  await comTarefas(page, [
    { id: 'a', title: 'Estudar', priority: 'alta', subtasks: [{ id: '1', title: 'Ler o capítulo' }] },
    { id: 'b', title: 'Pagar conta', dueDate: '2026-12-22' },
    { id: 'c', title: 'Enviar proposta', dueDate: '2026-12-23' },
  ])
  await expect(secao(page, 'Today').getByRole('listitem')).toHaveCount(2)
  await expect(cartao(page, 'Pagar conta')).toContainText('Overdue')

  await page.evaluate(() => {
    window.__cliques = 0
    document.addEventListener('click', () => (window.__cliques += 1), true)
  })
  await cartao(page, 'Estudar').getByRole('button', { name: 'Do today' }).click()
  await iniciarFoco(page, 'Estudar')
  await expect(painel(page).getByRole('heading', { name: 'Ler o capítulo' })).toBeVisible()
  await expect(botao(painel(page), 'Pause')).toBeVisible()
  expect(await page.evaluate(() => window.__cliques)).toBeLessThanOrEqual(5)
})

test('UC-02 alternativo: o foco que acaba no meio da etapa conta 1 e mantém a mesma etapa', async ({ page }) => {
  await page.clock.install({ time: MANHA })
  await comTarefas(page, [
    { id: 'a', title: 'Relatório', subtasks: [{ id: '1', title: 'Rascunho' }, { id: '2', title: 'Revisão' }] },
  ])
  await iniciarFoco(page, 'Relatório')
  await page.clock.fastForward(25 * 60_000 + 1000)
  await expect(painel(page).getByText('Short break')).toBeVisible()
  await expect(painel(page).getByRole('heading', { name: 'Rascunho' })).toBeVisible()
  await expect
    .poll(async () => (await tarefasSalvas(page))[0])
    .toMatchObject({ pomodorosDone: 1, subtasks: [{ done: false }, { done: false }] })
})

test('concluir pelo painel uma tarefa atrasada que se repete cria uma só, sem herdar o timer', async ({ page }) => {
  await page.clock.install({ time: MANHA })
  await comTarefas(page, [
    { id: 'a', title: 'Treinar', dueDate: '2026-12-01', repeat: 'semanal', subtasks: [{ id: '1', title: 'Aquecer' }] },
  ])
  await iniciarFoco(page, 'Treinar')
  await botao(painel(page), 'Complete step').click()
  await botao(painel(page), 'Complete task').click()
  await expect(painel(page)).toHaveCount(0)
  await expect(secao(page, 'Later').getByText('Due Dec 29')).toBeVisible()

  const [feita, proxima, ...outras] = await tarefasSalvas(page)
  expect(outras).toEqual([])
  expect(feita).toMatchObject({ id: 'a', iscompleted: true, subtasks: [{ done: true }] })
  expect(proxima).toMatchObject({ iscompleted: false, dueDate: '2026-12-29', pomodorosDone: 0, subtasks: [{ done: false }] })
  const timers = await page.evaluate(() => JSON.parse(localStorage.getItem('pomodoro')))
  expect(timers).toEqual({ ativa: null, porTarefa: {} })
})

test('exportar, limpar o navegador e importar devolve a mesma lista, com Hoje, prazo, repetição e focos', async ({ page }) => {
  await page.clock.install({ time: MANHA })
  await comTarefas(page, [
    { id: 'a', title: 'Aluguel', dueDate: '2027-01-31', repeat: 'mensal', repeatDay: 31, priority: 'alta' },
    { id: 'b', title: 'Ler', todaySince: '2026-12-22', subtasks: [{ id: '1', title: 'Capítulo 1', done: true }] },
  ])
  await iniciarFoco(page, 'Ler')
  await page.clock.fastForward(25 * 60_000 + 1000)
  await expect(painel(page).getByText('Short break')).toBeVisible()
  const dados = () => page.evaluate(() => ['tasks', 'focos'].map((chave) => JSON.parse(localStorage.getItem(chave))))
  await expect.poll(async () => (await dados())[0].map((t) => t.pomodorosDone)).toEqual([0, 1])
  const antes = await dados()
  expect(antes[1]).toHaveLength(1)

  await botao(page, 'Settings').click()
  const baixando = page.waitForEvent('download')
  await botao(page, 'Export').click()
  const buffer = await readFile(await (await baixando).path())

  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await expect(page.getByText('No tasks yet. Add your first one above!')).toBeVisible()

  await botao(page, 'Settings').click()
  await page.getByLabel('Import').setInputFiles({ name: 'copia.json', mimeType: 'application/json', buffer })
  await botao(page, 'Merge').click()
  await expect(page.getByText('Backup imported.')).toBeVisible()
  await expect.poll(dados).toEqual(antes)
  await expect(cartao(page, 'Ler')).toContainText('From yesterday')
  await expect(cartao(page, 'Aluguel')).toContainText('Due Jan 31, 2027')
})

test('tirar o prazo tira o selo e devolve a tarefa para Depois', async ({ page }) => {
  await page.clock.install({ time: MANHA })
  await comTarefas(page, [{ id: 'a', title: 'Pagar conta', dueDate: '2026-12-22', repeat: 'mensal' }])
  await cartao(page, 'Pagar conta').getByRole('link').click()
  await botao(page, 'Remove due date').click()
  await botao(page, 'Back').click()
  await expect(secao(page, 'Later').getByText('Pagar conta')).toBeVisible()
  await expect(page.getByRole('listitem')).toHaveCount(1)
  await expect(page.getByRole('listitem').getByText(/overdue|due |every month/i)).toHaveCount(0)
})
