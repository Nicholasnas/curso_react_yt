import { expect, test } from '@playwright/test'
import { cartao, comTarefas, tarefasSalvas } from './helpers'

const TERCA = new Date(2026, 11, 29, 9, 0)
const DIA = 24 * 60 * 60_000
const CURSO = '# Basics\nJSX\nProps\nState\n# Hooks\nuseState\nuseEffect\nuseMemo'
const secao = (page, name) => page.getByRole('region', { name })

async function cadastrarCurso(page) {
  await page.goto('/goals')
  await page.getByRole('button', { name: 'New goal' }).click()
  await page.getByLabel('Name').fill('React course')
  await page.getByText('Year', { exact: true }).click()
  await page.getByText('Next year').click()
  await page.getByLabel('Steps', { exact: true }).fill(CURSO)
  await expect(page.getByText('2 modules, 6 steps')).toBeVisible()
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'React course' })).toBeVisible()
}

test('CU-01 e CU-02: colar um curso, focar na etapa do dia e receber a próxima amanhã', async ({ page }) => {
  const violacoes = []
  page.on('console', (msg) => /Content Security Policy/i.test(msg.text()) && violacoes.push(msg.text()))
  await page.clock.install({ time: TERCA })
  await cadastrarCurso(page)
  await expect(page.getByText('0 of 6 steps')).toBeVisible()
  await expect(page.getByText('Ends around Jan 5, 2027, 4 steps this week')).toBeVisible()

  await page.goto('/')
  await expect(secao(page, 'Today').getByRole('listitem')).toHaveCount(1)
  await expect(cartao(page, 'JSX')).toContainText('React course')
  await cartao(page, 'JSX').getByRole('link').click()
  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await page.clock.fastForward(10 * 60_000)
  await page.getByRole('button', { name: 'Back', exact: true }).click()
  await page.getByRole('complementary', { name: 'In progress' }).getByRole('button', { name: 'Complete task' }).click()

  await page.clock.fastForward(DIA)
  await expect(secao(page, 'Today').getByRole('link')).toHaveText([/^Props/])
  await page.goto('/goals')
  await expect(page.getByRole('link', { name: /React course/ })).toContainText('1 of 6 steps')
  expect(violacoes).toEqual([])
})

test('CU-02: ficar dias sem concluir deixa uma etapa só', async ({ page }) => {
  await page.clock.install({ time: TERCA })
  await cadastrarCurso(page)
  for (let dia = 0; dia < 3; dia += 1) {
    await page.clock.fastForward(DIA)
    await page.goto('/')
    await expect(secao(page, 'Today').getByRole('listitem')).toHaveCount(1)
  }
  expect((await tarefasSalvas(page)).map(({ title }) => title)).toEqual(['JSX'])
})

test('duas abas abertas na virada do dia mantêm uma tarefa por etapa', async ({ context, page }) => {
  await context.clock.install({ time: TERCA })
  await cadastrarCurso(page)
  await page.goto('/')
  const outra = await context.newPage()
  await outra.goto('/')
  await cartao(outra, 'JSX').getByRole('button', { name: 'Done: JSX' }).click()
  await context.clock.fastForward(DIA)
  for (const aba of [page, outra]) await expect(secao(aba, 'Today').getByRole('link')).toHaveText([/^Props/])
  expect((await tarefasSalvas(page)).map(({ id }) => id).length).toBe(2)
})

test('CU-03: pelo teclado, reordenar as etapas muda a previsão', async ({ page }) => {
  await page.clock.install({ time: TERCA })
  await cadastrarCurso(page)
  await page.getByRole('button', { name: 'Edit steps' }).click()
  const alca = page.getByRole('button', { name: 'Drag: State' })
  await alca.focus()
  await page.keyboard.press('Space')
  await expect(alca).toHaveAttribute('aria-pressed', 'true')
  await page.clock.runFor(100)
  await page.keyboard.press('ArrowUp')
  await page.clock.runFor(100)
  await page.keyboard.press('Space')
  await page.clock.runFor(500)
  await page.getByRole('button', { name: 'Finish editing' }).click()
  await expect(page.getByRole('listitem').filter({ hasText: 'State' })).toContainText('Wed, Dec 30')
  await expect(page.getByRole('listitem').filter({ hasText: 'Props' })).toContainText('Thu, Dec 31')
})

test('CU-04: a última etapa oferece concluir a meta, e as tarefas antigas não mudam', async ({ page }) => {
  await page.clock.install({ time: TERCA })
  await comTarefas(page, [{ id: 'a', title: 'Read' }])
  const [antes] = await tarefasSalvas(page)
  await cadastrarCurso(page)
  await page.getByText('Hooks').click()
  for (const caixa of await page.getByRole('checkbox').all()) await caixa.check()
  await page.getByRole('button', { name: 'Complete goal' }).click()
  await expect(page.getByText('Completed', { exact: true })).toBeVisible()
  expect((await tarefasSalvas(page))[0]).toEqual(antes)
})

test('CU-05: o calendário mostra o que foi feito e recalcula o que vem', async ({ page }) => {
  await page.clock.install({ time: TERCA })
  await cadastrarCurso(page)
  await page.getByRole('checkbox', { name: 'Step done: JSX' }).check()
  await page.goto('/goals')
  await page.getByRole('link', { name: 'Calendar' }).click()
  const hoje = page.getByRole('button', { name: 'Tue, Dec 29, 1 done' })
  await expect(hoje).toHaveAttribute('aria-pressed', 'true')
  await hoje.press('ArrowRight')
  await expect(page.getByRole('button', { name: 'Wed, Dec 30, 1 planned' })).toBeFocused()
  await expect(page.getByRole('region', { name: 'Wed, Dec 30' })).toContainText('Props')

  await page.clock.fastForward(2 * DIA)
  await expect(page.getByRole('button', { name: 'Wed, Dec 30', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Thu, Dec 31, 1 planned' }).click()
  await expect(page.getByRole('region', { name: 'Thu, Dec 31' })).toContainText('Props')
})

test('a meta não passa de 500 etapas, somando as que já existem', async ({ page }) => {
  await page.goto('/goals')
  await page.evaluate(() => {
    const etapas = Array.from({ length: 499 }, (_, i) => ({ id: `e${i}`, titulo: `Step ${i}`, feitaEm: null }))
    const meta = { id: 'm', nome: 'Big', periodo: 'ano', fimDoPeriodo: '2099-12-31', ritmo: null, modulos: [{ id: 'x', nome: '', etapas }] }
    localStorage.setItem('metas', JSON.stringify([meta]))
  })
  const total = () => page.evaluate(() => JSON.parse(localStorage.getItem('metas'))[0].modulos[0].etapas.length)
  await page.goto('/goals/m')
  await page.getByRole('button', { name: 'Edit steps' }).click()
  await page.getByLabel('New steps').fill('A\nB')
  await expect(page.getByText('The goal would have 501 steps. The limit is 500.')).toBeVisible()
  await page.getByRole('button', { name: 'Add steps' }).click()
  expect(await total()).toBe(499)
  await page.getByLabel('New steps').fill('A')
  await page.getByRole('button', { name: 'Add steps' }).click()
  await expect.poll(total).toBe(500)
})
