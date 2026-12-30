import { expect, test } from '@playwright/test'
import { arrastarComToque, comTarefas, prepararRevisao, respostaCerta, tarefasSalvas } from './helpers'

const ordemSalva = async (page) => (await tarefasSalvas(page)).map((t) => t.title)

test.describe('reordenar com o dedo (celular)', () => {
  test.beforeEach(async ({ page }) => {
    await comTarefas(page, [
      { id: 'a', title: 'Primeira', subtasks: [{ id: 's1', title: 'Passo A' }, { id: 's2', title: 'Passo B' }] },
      { id: 'b', title: 'Segunda' },
      { id: 'c', title: 'Terceira' },
    ])
  })

  test('segurar a alça e arrastar muda a ordem da lista', async ({ page }) => {
    await arrastarComToque(
      page,
      page.getByRole('button', { name: 'Drag: Terceira' }),
      page.getByRole('button', { name: 'Drag: Primeira' }),
    )
    await expect.poll(() => ordemSalva(page)).toEqual(['Terceira', 'Primeira', 'Segunda'])
  })

  test('segurar e arrastar muda a ordem das etapas de uma meta', async ({ page }) => {
    await page.evaluate(() => {
      const etapas = ['One', 'Two', 'Three'].map((titulo) => ({ id: titulo, titulo, feitaEm: null }))
      const meta = { id: 'm', nome: 'Course', periodo: 'ano', fimDoPeriodo: '2099-12-31', ritmo: null, modulos: [{ id: 'x', nome: '', etapas }] }
      localStorage.setItem('metas', JSON.stringify([meta]))
    })
    await page.goto('/goals/m')
    await page.getByRole('button', { name: 'Edit steps' }).tap()
    await arrastarComToque(page, page.getByRole('button', { name: 'Drag: Three' }), page.getByRole('button', { name: 'Drag: One' }))
    const ordem = () => page.evaluate(() => JSON.parse(localStorage.getItem('metas'))[0].modulos[0].etapas.map(({ id }) => id))
    await expect.poll(ordem).toEqual(['Three', 'One', 'Two'])
  })

  test('UC-11: segurar e arrastar leva a tarefa de Later para Today', async ({ page }) => {
    const hoje = new Date().toLocaleDateString('en-CA')
    await arrastarComToque(page, page.getByRole('button', { name: 'Drag: Segunda' }), page.getByText('Drag a task here'))
    await expect(page.getByRole('region', { name: 'Today' }).getByRole('listitem')).toHaveText([/Segunda/])
    expect((await tarefasSalvas(page)).map((t) => t.todaySince)).toEqual([null, hoje, null])
  })

  test('arrastar sem segurar (rolagem rápida) não reordena', async ({ page }) => {
    await arrastarComToque(
      page,
      page.getByRole('button', { name: 'Drag: Terceira' }),
      page.getByRole('button', { name: 'Drag: Primeira' }),
      { segurarMs: 0 },
    )
    await page.waitForTimeout(300)
    expect(await ordemSalva(page)).toEqual(['Primeira', 'Segunda', 'Terceira'])
  })

  test('segurar e arrastar também reordena os passos do roteiro', async ({ page }) => {
    await page.goto('/task/a')
    await arrastarComToque(
      page,
      page.getByRole('button', { name: 'Drag: Passo B' }),
      page.getByRole('button', { name: 'Drag: Passo A' }),
    )
    await expect
      .poll(async () => (await tarefasSalvas(page))[0].subtasks.map((s) => s.title))
      .toEqual(['Passo B', 'Passo A'])
  })
})

test.describe('revisar com o dedo (celular)', () => {
  test('TRILHA-01: abrir o último conceito da trilha, estudar e voltar para ela', async ({ page }) => {
    await page.goto('/review')
    await page.getByRole('link', { name: /^Concurrency in practice/ }).tap()
    await page.getByRole('link', { name: /Falhas entre serviços/ }).tap()
    await page.getByRole('button', { name: 'Start' }).tap()
    await page.getByRole('button', { name: 'Show answer' }).tap()
    await page.getByRole('button', { name: 'I knew it' }).tap()
    await page.getByRole('button', { name: 'Back' }).tap()
    await expect(page.getByRole('listitem').filter({ hasText: 'Falhas entre serviços' })).toContainText('Learning')
  })

  test('TRILHA-02: seguir a trilha só com toque, sem um dos conceitos', async ({ page }) => {
    await page.goto('/review/path/concorrencia')
    await page.getByRole('button', { name: 'Follow this path' }).tap()
    await page.getByText('Memória', { exact: true }).tap()
    await page.getByRole('button', { name: 'Save' }).tap()
    await expect(page.getByText('0 of 5 steps')).toBeVisible()
  })

  test('TRILHA-03: a base do tema abre com um toque', async ({ page }) => {
    await page.goto('/review/sistemas?concept=so-concorrencia')
    await page.getByRole('link', { name: 'Processos e threads' }).tap()
    await expect(page.getByRole('radio', { name: 'Processos e threads' })).toBeChecked()
  })

  for (const formato of ['flashcards', 'alternativas', 'verdadeiro-falso']) {
    test(`CU-01: uma sessão inteira só com toque, em ${formato}`, async ({ page }) => {
      const total = await prepararRevisao(page, { tema: 'DNS', formato })
      await page.getByRole('button', { name: 'Start' }).tap()
      for (let feitos = 0; feitos < total; feitos += 1) {
        await expect(page.getByText(`${feitos} of ${total} done`)).toBeVisible()
        if (formato === 'flashcards') await page.getByRole('button', { name: 'Show answer' }).tap()
        await (await respostaCerta(page, formato)).tap()
        if (formato !== 'flashcards') await page.getByRole('button', { name: 'Next' }).tap()
      }
      await expect(page.getByText(`${total} of ${total} right the first time`)).toBeVisible()
    })
  }
})
