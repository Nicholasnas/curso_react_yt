import { expect, test } from '@playwright/test'
import { cartao, comTarefas, tarefasSalvas } from './helpers'

test.describe('lista de tarefas', () => {
  test('lista vazia mostra o convite para criar a primeira', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByText('Nenhuma tarefa ainda. Adicione a primeira acima!')).toBeVisible()
  })

  test('criar uma tarefa mostra título, primeira linha da descrição e data, e sobrevive ao recarregar', async ({ page }) => {
    await page.goto('/')
    await page.getByLabel('Título da tarefa').fill('Comprar pão')
    await page.getByLabel('Descrição da tarefa').fill('Na padaria da esquina')
    await page.getByRole('button', { name: 'Adicionar' }).click()

    const card = cartao(page, 'Comprar pão')
    await expect(card).toContainText('Na padaria da esquina')
    await expect(card).toContainText(/Criada em \d{2}\/\d{2}, \d{2}:\d{2}/)
    await expect(page.getByLabel('Título da tarefa')).toHaveValue('')

    await page.reload()
    await expect(cartao(page, 'Comprar pão')).toBeVisible()
    const [salva] = await tarefasSalvas(page)
    expect(salva).toMatchObject({ title: 'Comprar pão', iscompleted: false, priority: 'media', subtasks: [] })
  })

  test('título vazio mostra erro e não cria nada', async ({ page }) => {
    await page.goto('/')
    await page.getByLabel('Título da tarefa').fill('   ')
    await page.getByRole('button', { name: 'Adicionar' }).click()
    await expect(page.getByText('Informe o título da tarefa.')).toBeVisible()
    await expect(page.getByText('Nenhuma tarefa ainda. Adicione a primeira acima!')).toBeVisible()
  })

  test('concluir e reabrir atualiza o contador e grava completedAt', async ({ page }) => {
    await comTarefas(page, [
      { id: 'a', title: 'Lavar louça', description: '' },
      { id: 'b', title: 'Estudar React', description: '' },
    ])
    await expect(page.getByText('0 de 2 concluída(s)')).toBeVisible()

    const alternar = cartao(page, 'Lavar louça').getByRole('button', { name: /^Lavar louça/ })
    await expect(alternar).toHaveAttribute('aria-pressed', 'false')
    await alternar.click()
    await expect(alternar).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByText('1 de 2 concluída(s)')).toBeVisible()
    let [lavar] = await tarefasSalvas(page)
    expect(lavar.iscompleted).toBe(true)
    expect(Number.isNaN(Date.parse(lavar.completedAt))).toBe(false)

    await alternar.click()
    await expect(page.getByText('0 de 2 concluída(s)')).toBeVisible()
    ;[lavar] = await tarefasSalvas(page)
    expect(lavar.completedAt).toBeNull()
  })

  test('excluir remove só a tarefa escolhida, também depois de recarregar', async ({ page }) => {
    await comTarefas(page, [
      { id: 'a', title: 'Lavar louça' },
      { id: 'b', title: 'Estudar React' },
    ])
    await cartao(page, 'Lavar louça').getByRole('button', { name: 'Excluir tarefa' }).click()
    await expect(cartao(page, 'Lavar louça')).toHaveCount(0)
    await page.reload()
    await expect(cartao(page, 'Estudar React')).toBeVisible()
    expect((await tarefasSalvas(page)).map((t) => t.id)).toEqual(['b'])
  })
})

test.describe('dados salvos', () => {
  test('tarefas no formato antigo continuam aparecendo e ganham os campos novos', async ({ page }) => {
    await comTarefas(page, [{ id: 1, title: 'Tarefa antiga', description: 'Linha 1\nLinha 2', iscompleted: false }])
    const card = cartao(page, 'Tarefa antiga')
    await expect(card).toContainText('Linha 1')
    await expect(card).not.toContainText('Linha 2')

    const [salva] = await tarefasSalvas(page)
    expect(salva).toMatchObject({
      title: 'Tarefa antiga',
      priority: 'media',
      subtasks: [],
      pomodorosEstimated: 1,
      pomodorosDone: 0,
      completedAt: null,
    })
    expect(typeof salva.id).toBe('string')
    expect(Number.isNaN(Date.parse(salva.createdAt))).toBe(false)
  })

  test('conteúdo corrompido não é apagado: vai para tasks_backup', async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => localStorage.setItem('tasks', '{isso não é json'))
    await page.reload()
    await expect(page.getByText('Nenhuma tarefa ainda. Adicione a primeira acima!')).toBeVisible()
    expect(await page.evaluate(() => localStorage.getItem('tasks_backup'))).toBe('{isso não é json')
  })
})

test.describe('selo "Pendente"', () => {
  const criadaEm = new Date('2026-12-17T09:00:00')

  test('aparece só para tarefa aberta há 24h ou mais, e surge sozinho com a página aberta', async ({ page }) => {
    await page.clock.install({ time: new Date(criadaEm.getTime() + 24 * 3600_000 - 30_000) })
    await comTarefas(page, [
      { id: 'a', title: 'Quase um dia', createdAt: criadaEm.toISOString() },
      { id: 'b', title: 'Já concluída', createdAt: '2026-12-01T09:00:00', iscompleted: true },
    ])
    await expect(cartao(page, 'Quase um dia')).not.toContainText('Pendente')

    await page.clock.fastForward(60_000)
    await expect(cartao(page, 'Quase um dia')).toContainText('Pendente há 1 dia(s)')
    await page.getByText('Concluídas (1)').click()
    await expect(cartao(page, 'Já concluída')).not.toContainText('Pendente')
  })

  test('conta os dias arredondando para baixo', async ({ page }) => {
    await page.clock.install({ time: new Date(criadaEm.getTime() + 60 * 3600_000) })
    await comTarefas(page, [{ id: 'a', title: 'Antiga', createdAt: criadaEm.toISOString() }])
    await expect(cartao(page, 'Antiga')).toContainText('Pendente há 2 dia(s)')
  })
})
