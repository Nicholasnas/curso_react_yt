import { expect, test } from '@playwright/test'
import { cartao, comTarefas, levarAte, pegar, tarefasSalvas } from './helpers'

const MANHA = new Date(2026, 11, 23, 9, 0)
const HOJE = '2026-12-23'
const secao = (page, name) => page.getByRole('region', { name, exact: true })
const itens = (page, name) => secao(page, name).getByRole('listitem')

const lista = [
  { id: 'a', title: 'Alpha', dueDate: HOJE, repeat: 'semanal' },
  { id: 'b', title: 'Beta', todaySince: HOJE },
  { id: 'c', title: 'Gamma', dueDate: '2026-12-30' },
  { id: 'd', title: 'Delta' },
]

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: MANHA })
  await comTarefas(page, lista)
})

test('UC-11: arrastar de Later para o topo de Today, com o mesmo prazo, e reencontrar depois de recarregar', async ({ page }) => {
  await pegar(page, 'Gamma')
  await levarAte(page, cartao(page, 'Alpha'), 0.2)
  await page.mouse.up()
  await expect(itens(page, 'Today')).toHaveText([/Gamma/, /Alpha/, /Beta/])
  await page.reload()
  await expect(itens(page, 'Today')).toHaveText([/Gamma/, /Alpha/, /Beta/])
  await expect(itens(page, 'Later')).toHaveText([/Delta/])
  expect((await tarefasSalvas(page)).find(({ id }) => id === 'c').dueDate).toBe('2026-12-30')
})

test('o card acompanha o ponteiro até a outra seção', async ({ page }) => {
  await pegar(page, 'Delta')
  await levarAte(page, cartao(page, 'Alpha'))
  const alvo = await cartao(page, 'Alpha').boundingBox()
  const copia = page.locator('[aria-hidden="true"][inert]').filter({ hasText: 'Delta' })
  await expect
    .poll(async () => {
      const { y, height } = await copia.boundingBox()
      return Math.abs(y + height / 2 - (alvo.y + alvo.height / 2))
    })
    .toBeLessThan(2)
  await page.keyboard.press('Escape')
  await page.mouse.up()
  await expect(copia).toHaveCount(0)
})

test('soltar entre duas tarefas ou depois da última respeita a posição', async ({ page }) => {
  await pegar(page, 'Delta')
  await levarAte(page, cartao(page, 'Alpha'), 0.85)
  await page.mouse.up()
  await expect(itens(page, 'Today')).toHaveText([/Alpha/, /Delta/, /Beta/])
  await pegar(page, 'Gamma')
  await levarAte(page, cartao(page, 'Beta'), 0.9)
  await page.mouse.up()
  await expect(itens(page, 'Today')).toHaveText([/Alpha/, /Delta/, /Beta/, /Gamma/])
})

test('UC-11: arrastar para Later a que vence hoje adia para amanhã, e Undo devolve seção, posição e prazo', async ({ page }) => {
  const antes = await tarefasSalvas(page)
  await pegar(page, 'Alpha')
  await levarAte(page, cartao(page, 'Delta'), 0.9)
  await page.mouse.up()
  await expect(page.getByRole('status').filter({ hasText: 'Moved to tomorrow' })).toBeVisible()
  await expect(itens(page, 'Later')).toHaveText([/Gamma/, /Delta/, /Alpha.*Due Dec 24/])
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(itens(page, 'Today')).toHaveText([/Alpha.*Due today/, /Beta/])
  expect(await tarefasSalvas(page)).toEqual(antes)
})

test('a seção vazia aparece como destino durante o arraste', async ({ page }) => {
  await comTarefas(page, [{ id: 'b', title: 'Beta', todaySince: HOJE }])
  await expect(secao(page, 'Later')).toHaveCount(0)
  await pegar(page, 'Beta')
  await expect(secao(page, 'Later')).toContainText('Drop here to do it later.')
  await levarAte(page, page.getByText('Drop here to do it later.'))
  await page.mouse.up()
  await expect(itens(page, 'Later')).toHaveText([/Beta/])

  await pegar(page, 'Beta')
  await levarAte(page, page.getByText('Drag a task here'))
  await page.mouse.up()
  await expect(itens(page, 'Today')).toHaveText([/Beta/])
  await expect(page.getByText('Moved to tomorrow')).toHaveCount(0)
})

test('Esc ou soltar fora das seções mantém tudo como estava', async ({ page }) => {
  const antes = await tarefasSalvas(page)
  await pegar(page, 'Alpha')
  await levarAte(page, cartao(page, 'Delta'))
  await page.keyboard.press('Escape')
  await page.mouse.up()
  await pegar(page, 'Delta')
  await levarAte(page, page.getByLabel('Task title'))
  await page.mouse.up()
  await expect(itens(page, 'Today')).toHaveText([/Alpha/, /Beta/])
  expect(await tarefasSalvas(page)).toEqual(antes)
})

test('pelo teclado: Espaço, setas e Espaço levam a tarefa para a outra seção', async ({ page }) => {
  const alca = page.getByRole('button', { name: 'Drag: Gamma' })
  const anuncio = page.locator('[id^="DndLiveRegion"]')
  await alca.focus()
  await page.keyboard.press('Space')
  await expect(alca).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('ArrowUp')
  await expect(anuncio).toContainText('over droppable area b')
  await page.keyboard.press('ArrowUp')
  await expect(anuncio).toContainText('over droppable area a')
  await page.keyboard.press('Space')
  await expect(itens(page, 'Today')).toHaveText([/Gamma/, /Alpha/, /Beta/])
  await expect(page.getByRole('button', { name: 'Drag: Gamma' })).toBeFocused()
})

test('uma concluída não muda de seção', async ({ page }) => {
  await cartao(page, 'Beta').getByRole('button', { name: 'Done: Beta' }).click()
  const antes = await tarefasSalvas(page)
  await pegar(page, 'Beta')
  await levarAte(page, cartao(page, 'Delta'))
  await page.mouse.up()
  await expect(itens(page, 'Today')).toHaveText([/Alpha/, /Beta/])
  expect(await tarefasSalvas(page)).toEqual(antes)
})

test('se outra aba muda a lista durante o arraste, a tarefa certa é movida', async ({ page, context }) => {
  await pegar(page, 'Gamma')
  await levarAte(page, cartao(page, 'Alpha'), 0.2)
  const outra = await context.newPage()
  await outra.goto('/')
  await outra.evaluate(() => {
    const [a, b, c, d] = JSON.parse(localStorage.getItem('tasks'))
    localStorage.setItem('tasks', JSON.stringify([{ ...d, id: 'z', title: 'Zeta' }, b, c, d, { ...a, title: 'Alpha 2' }]))
  })
  await expect(cartao(page, 'Zeta')).toBeVisible()
  await page.mouse.up()
  await expect(itens(page, 'Today').filter({ hasText: 'Gamma' })).toHaveCount(1)
  expect((await tarefasSalvas(page)).map(({ title }) => title).sort()).toEqual(['Alpha 2', 'Beta', 'Delta', 'Gamma', 'Zeta'])
})
