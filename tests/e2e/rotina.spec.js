import { expect, test } from '@playwright/test'
import { cartao, comTarefas, tarefasSalvas } from './helpers'

const secao = (page, name) => page.getByRole('region', { name, exact: true })
const concluir = (dentro, titulo) => dentro.getByRole('button', { name: `Done: ${titulo}` }).click()

async function abrirNoDia(page, ...data) {
  await page.clock.setFixedTime(new Date(...data))
  await page.goto('/')
}

test('UC-07: digitar o título e Enter cria a tarefa de hoje que se repete todo dia', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 23, 9, 0) })
  await page.goto('/')
  await page.getByLabel('Task title').fill('Read')
  await page.keyboard.press('Enter')
  await expect(secao(page, 'Today').getByRole('listitem')).toContainText('Due today, every day')

  await page.getByLabel('Task title').fill('Buy a keyboard')
  await page.getByLabel('Repeat').selectOption({ label: "Don't repeat" })
  await page.getByRole('button', { name: 'Add', exact: true }).click()
  await concluir(page, 'Buy a keyboard')
  await concluir(page, 'Read')
  await expect(secao(page, 'Today')).toContainText('All done for today')
  await expect(secao(page, 'Later').getByRole('listitem')).toHaveCount(1)
  await expect(secao(page, 'Later')).toContainText('Due Dec 24')

  await page.reload()
  await expect(secao(page, 'Today').getByRole('listitem')).toHaveCount(2)
})

test('UC-08: na manhã seguinte, o que ficou aberto está em Today, e o que foi feito, em Yesterday', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 22, 9, 0) })
  await page.goto('/')
  for (const titulo of ['Read', 'Duolingo', 'Walk']) {
    await page.getByLabel('Task title').fill(titulo)
    await page.keyboard.press('Enter')
  }
  await concluir(page, 'Read')

  await abrirNoDia(page, 2026, 11, 23, 7, 0)
  await expect(secao(page, 'Today').getByRole('listitem')).toHaveCount(3)
  await expect(secao(page, 'Today')).toContainText('0 of 3 done')
  await expect(secao(page, 'Today').getByText('Overdue')).toHaveCount(2)
  await expect(secao(page, 'Yesterday')).toHaveCount(0)
  await page.getByText('Completed (1)').click()
  await expect(secao(page, 'Yesterday').getByRole('listitem')).toHaveCount(1)
  await expect(secao(page, 'Yesterday')).toContainText('Read')

  await concluir(page, 'Duolingo')
  await expect(secao(page, 'Today')).toContainText('1 of 3 done')
})

test('UC-09: contas com prazo no dia 8 aparecem em Today no dia 8 e voltam no mês seguinte', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 23, 9, 0) })
  await page.goto('/')
  await page.getByLabel('Task title').fill('Split the bills')
  await page.getByLabel('Due date').fill('2027-01-08')
  await page.getByLabel('Repeat').selectOption({ label: 'Every month' })
  await page.getByRole('button', { name: 'Add', exact: true }).click()
  await expect(secao(page, 'Later')).toContainText('Due Jan 8, 2027, every month')

  await abrirNoDia(page, 2027, 0, 8, 7, 0)
  await expect(secao(page, 'Today')).toContainText('Due today')
  await concluir(page, 'Split the bills')
  await expect(secao(page, 'Later')).toContainText('Due Feb 8, every month')
})

test('tocar no prazo do formulário abre o calendário, e limpar a data tira a repetição', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => {
    window.__aberturas = 0
    HTMLInputElement.prototype.showPicker = () => (window.__aberturas += 1)
  })
  await page.getByLabel('Due date').click()
  expect(await page.evaluate(() => window.__aberturas)).toBe(1)
  await page.getByLabel('Due date').fill('')
  await expect(page.getByText('No due date')).toBeVisible()
  await expect(page.getByLabel('Repeat')).toHaveCount(0)
})

test('excluir a tarefa aberta encerra a rotina, e as tarefas antigas mantêm o que tinham', async ({ page }) => {
  await comTarefas(page, [{ id: 'v', title: 'Old one' }, { id: 'd', title: 'Daily', dueDate: '2026-12-01', repeat: 'diaria' }])
  expect(await tarefasSalvas(page)).toMatchObject([{ dueDate: null, repeat: null }, { dueDate: '2026-12-01', repeat: 'diaria' }])
  await cartao(page, 'Daily').getByRole('link').click()
  await page.getByRole('button', { name: 'Delete task' }).click()
  await page.reload()
  expect((await tarefasSalvas(page)).map(({ title }) => title)).toEqual(['Old one'])
})
