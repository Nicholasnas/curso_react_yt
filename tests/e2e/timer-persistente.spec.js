import { expect, test } from '@playwright/test'
import { cartao, comTarefas, tarefasSalvas } from './helpers'

const iniciar = (page) => page.getByRole('button', { name: 'Iniciar', exact: true }).click()
const voltar = (page) => page.getByRole('button', { name: 'Voltar', exact: true }).click()
const painel = (page) => page.getByRole('complementary', { name: 'Em andamento' })

test.describe('timer persistente', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-23T09:00:00') })
    await comTarefas(page, [
      { id: 'a', title: 'Tarefa A', subtasks: [{ id: 's1', title: 'Rascunho', done: true }, { id: 's2', title: 'Revisão' }] },
      { id: 'b', title: 'Tarefa B' },
    ])
    await page.goto('/task/a')
    await page.clock.pauseAt(new Date('2026-12-23T09:30:00'))
  })

  test('ir à lista mostra o painel correndo, e voltar não zera o tempo nem as etapas', async ({ page }) => {
    await iniciar(page)
    await page.clock.runFor(60_000)
    await voltar(page)
    await expect(painel(page)).toContainText('Revisão')
    await expect(painel(page).getByRole('timer')).toHaveText('24:00')
    await page.clock.runFor(60_000)
    await expect(painel(page).getByRole('timer')).toHaveText('23:00')
    await expect(cartao(page, 'Tarefa A')).toContainText('Em andamento')

    await painel(page).getByRole('link', { name: 'Tarefa A' }).click()
    await expect(page.getByRole('timer')).toHaveText('23:00')
    await expect(page.getByRole('button', { name: 'Pausar' })).toBeVisible()
    await expect(page.getByRole('checkbox', { name: 'Etapa feita: Rascunho' })).toBeChecked()
  })

  test('recarregar mantém o timer rodando', async ({ page }) => {
    await iniciar(page)
    await page.clock.runFor(60_000)
    await page.reload()
    await expect(page.getByRole('button', { name: 'Pausar' })).toBeVisible()
    await expect(page.getByRole('timer')).toHaveText(/^2[34]:/)
  })

  test('iniciar B pausa A, e o painel passa a mostrar B', async ({ page }) => {
    await iniciar(page)
    await page.clock.runFor(60_000)
    await voltar(page)
    await cartao(page, 'Tarefa B').getByRole('button', { name: 'Ver detalhes' }).click()
    await iniciar(page)
    await voltar(page)
    await expect(painel(page).getByRole('link', { name: 'Tarefa B' })).toBeVisible()
    await cartao(page, 'Tarefa A').getByRole('button', { name: 'Ver detalhes' }).click()
    await expect(page.getByRole('timer')).toHaveText('24:00')
    await expect(page.getByRole('button', { name: 'Continuar' })).toBeVisible()
  })

  test('o foco que termina na lista conta uma vez, e concluir a tarefa tira o painel', async ({ page }) => {
    await iniciar(page)
    await voltar(page)
    await page.clock.fastForward(25 * 60_000 + 1_000)
    await expect(painel(page)).toContainText('Pausa curta')
    expect((await tarefasSalvas(page)).map((t) => t.pomodorosDone)).toEqual([1, 0])
    await cartao(page, 'Tarefa A').getByRole('button', { name: /^Tarefa A/ }).click()
    await expect(painel(page)).toBeHidden()
  })
})
