import { expect, test } from '@playwright/test'
import { arrastarComToque, comTarefas, tarefasSalvas } from './helpers'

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
      page.getByRole('button', { name: 'Arrastar: Terceira' }),
      page.getByRole('button', { name: 'Arrastar: Primeira' }),
    )
    await expect.poll(() => ordemSalva(page)).toEqual(['Terceira', 'Primeira', 'Segunda'])
  })

  test('arrastar sem segurar (rolagem rápida) não reordena', async ({ page }) => {
    await arrastarComToque(
      page,
      page.getByRole('button', { name: 'Arrastar: Terceira' }),
      page.getByRole('button', { name: 'Arrastar: Primeira' }),
      { segurarMs: 0 },
    )
    await page.waitForTimeout(300)
    expect(await ordemSalva(page)).toEqual(['Primeira', 'Segunda', 'Terceira'])
  })

  test('segurar e arrastar também reordena os passos do roteiro', async ({ page }) => {
    await page.goto('/task/a')
    await arrastarComToque(
      page,
      page.getByRole('button', { name: 'Arrastar: Passo B' }),
      page.getByRole('button', { name: 'Arrastar: Passo A' }),
    )
    await expect
      .poll(async () => (await tarefasSalvas(page))[0].subtasks.map((s) => s.title))
      .toEqual(['Passo B', 'Passo A'])
  })
})
