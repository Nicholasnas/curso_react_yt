import { expect, test } from '@playwright/test'
import { arrastarComMouse, comTarefas, tarefasSalvas } from './helpers'

const tres = [
  { id: 'a', title: 'Primeira', description: 'detalhe da primeira' },
  { id: 'b', title: 'Segunda' },
  { id: 'c', title: 'Terceira' },
]

const anuncio = (page) => page.locator('[id^="DndLiveRegion"]')

const titulosNaTela = async (page) => {
  const alcas = page.getByRole('button', { name: /^Arrastar: / })
  await expect(alcas.first()).toBeVisible()
  return alcas.evaluateAll((itens) => itens.map((alca) => alca.getAttribute('aria-label').replace('Arrastar: ', '')))
}
const ordemSalva = async (page) => (await tarefasSalvas(page)).map((t) => t.title)

test.describe('reordenar a lista', () => {
  test('arrastar com o mouse pela alça muda a ordem, grava e mantém depois de recarregar', async ({ page }) => {
    await comTarefas(page, tres)
    await arrastarComMouse(
      page,
      page.getByRole('button', { name: 'Arrastar: Terceira' }),
      page.getByRole('button', { name: 'Arrastar: Primeira' }),
    )
    await expect.poll(() => ordemSalva(page)).toEqual(['Terceira', 'Primeira', 'Segunda'])
    await page.reload()
    expect(await titulosNaTela(page)).toEqual(['Terceira', 'Primeira', 'Segunda'])
  })

  test('mover pelo teclado (Espaço, setas, Espaço) muda a ordem', async ({ page }) => {
    await comTarefas(page, tres)
    const alca = page.getByRole('button', { name: 'Arrastar: Primeira' })
    await alca.focus()
    await page.keyboard.press('Space')
    await expect(alca).toHaveAttribute('aria-pressed', 'true')
    await page.keyboard.press('ArrowDown')
    await expect(anuncio(page)).toContainText('over droppable area b')
    await page.keyboard.press('ArrowDown')
    await expect(anuncio(page)).toContainText('over droppable area c')
    await page.keyboard.press('Space')
    await expect.poll(() => ordemSalva(page)).toEqual(['Segunda', 'Terceira', 'Primeira'])
  })

  test('Esc durante o arraste pelo teclado cancela e a ordem não muda', async ({ page }) => {
    await comTarefas(page, tres)
    const alca = page.getByRole('button', { name: 'Arrastar: Primeira' })
    await alca.focus()
    await page.keyboard.press('Space')
    await expect(alca).toHaveAttribute('aria-pressed', 'true')
    await page.keyboard.press('ArrowDown')
    await expect(anuncio(page)).toContainText('over droppable area b')
    await page.keyboard.press('Escape')
    await page.keyboard.press('Space')
    await page.keyboard.press('Escape')
    await page.waitForTimeout(200)
    expect(await ordemSalva(page)).toEqual(['Primeira', 'Segunda', 'Terceira'])
  })

  test('mover não altera os outros campos das tarefas', async ({ page }) => {
    await comTarefas(page, tres)
    const antes = await tarefasSalvas(page)
    await arrastarComMouse(
      page,
      page.getByRole('button', { name: 'Arrastar: Primeira' }),
      page.getByRole('button', { name: 'Arrastar: Terceira' }),
    )
    await expect.poll(() => ordemSalva(page)).toEqual(['Segunda', 'Terceira', 'Primeira'])
    const depois = await tarefasSalvas(page)
    expect(depois.find((t) => t.id === 'a')).toEqual(antes.find((t) => t.id === 'a'))
  })

  test('clicar no card (fora da alça) conclui a tarefa sem mexer na ordem', async ({ page }) => {
    await comTarefas(page, tres)
    await page.getByRole('button', { name: /^Segunda/ }).click()
    expect(await ordemSalva(page)).toEqual(['Primeira', 'Segunda', 'Terceira'])
    expect((await tarefasSalvas(page))[1].iscompleted).toBe(true)
  })
})
